import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, BookOpen, Briefcase, Check, ChevronDown, CircleHelp, Heart, HeartHandshake, LayoutDashboard, LoaderCircle, LogOut, Menu, Plus, Search, ShieldCheck, UsersRound, X, Gift, Home, Download, FileSpreadsheet, PieChart, UserRound, Bell,
} from 'lucide-react';
import ChildCards from './ChildCards';
import ChildFace from './ChildFace';
import Dashboard from './Dashboard';
import Empty from './Empty';
import ImageUpload from './ImageUpload';
import PageTop from './PageTop';
import Logo from './Logo';
import { displayDate } from '../dates';

// The computer's own calendar date, worked out when it is needed so it stays right after midnight.
function dayString(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function earliestReview(planDate) {
  const tomorrow = dayString(1);
  return planDate && planDate > tomorrow ? planDate : tomorrow;
}

// An empty field keeps a saved review date that has already arrived; any other date must be tomorrow or later.
function resolveReviewDate(entered, saved) {
  if (!entered) return { value: saved && saved < dayString(1) ? saved : null };
  if (entered < dayString(1)) return { error: 'Next review date must be tomorrow or later.' };
  return { value: entered };
}

function NextReviewField({ name, saved, planDate }) {
  const arrived = Boolean(saved) && saved < dayString(1);
  return (
    <label className="form-field">Next review
      <input name={name} type="date" min={earliestReview(planDate)} defaultValue={arrived ? '' : saved || ''} />
      <small>{arrived ? `Saved review date: ${displayDate(saved)}. Choose a new date, or leave empty to keep it.` : 'Tomorrow or later'}</small>
    </label>
  );
}

const pages = [
  { section: 'Workspace', items: [{ id: 'overview', label: 'Dashboard', icon: LayoutDashboard }, { id: 'children', label: 'Children', icon: UsersRound }, { id: 'profile', label: 'My Profile', icon: UserRound }] },
  { section: 'Care & development', items: [{ id: 'health', label: 'Health', icon: Heart }, { id: 'education', label: 'Education', icon: BookOpen }, { id: 'alerts', label: 'Alerts', icon: AlertTriangle }] },
  { section: 'Management', items: [{ id: 'staff', label: 'Staff', icon: Briefcase, admin: true }, { id: 'donations', label: 'Donations', icon: Gift, admin: true }, { id: 'sponsors', label: 'Sponsors', icon: HeartHandshake, admin: true }, { id: 'family-care', label: 'Family care', icon: Home }, { id: 'reports', label: 'Reports', icon: PieChart, admin: true }, { id: 'report-center', label: 'Report Center', icon: FileSpreadsheet, admin: true }, { id: 'inquiries', label: 'Inquiries', icon: CircleHelp, admin: true }, { id: 'accounts', label: 'Access requests', icon: ShieldCheck, admin: true }] },
];

const recordConfig = {
  health: {
    title: 'Health records', endpoint: 'health', dateKey: 'recordDate',
    fields: [
      { key: 'title', label: 'Record title', required: true },
      { key: 'childId', label: 'Child', type: 'child', required: true },
      { key: 'recordType', label: 'Care type', type: 'select', options: ['Wellbeing review', 'Clinic visit', 'Care plan', 'Medication review', 'Therapy'], required: true },
      { key: 'recordDate', label: 'Record date', type: 'date' },
      { key: 'followUpDate', label: 'Follow-up date', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', options: ['CURRENT', 'FOLLOW_UP', 'COMPLETED', 'URGENT'], required: true },
      { key: 'details', label: 'Notes', type: 'textarea' },
    ],
  },
  education: {
    title: 'Education records', endpoint: 'education', dateKey: 'recordDate',
    fields: [
      { key: 'title', label: 'Progress update', required: true },
      { key: 'childId', label: 'Child', type: 'child', required: true },
      { key: 'school', label: 'School', required: true },
      { key: 'gradeLevel', label: 'Grade / level', required: true },
      { key: 'term', label: 'Term' },
      { key: 'attendancePercent', label: 'Attendance (%)', type: 'number', min: 0, max: 100, required: true },
      { key: 'recordDate', label: 'Update date', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', options: ['ON_TRACK', 'REVIEW', 'SUPPORT_NEEDED', 'COMPLETED'], required: true },
      { key: 'details', label: 'Notes', type: 'textarea' },
    ],
  },
  alerts: {
    title: 'Alerts', endpoint: 'alerts', dateKey: 'dueDate',
    fields: [
      { key: 'title', label: 'Alert', required: true },
      { key: 'category', label: 'Category', type: 'select', options: ['Health', 'Education', 'Family care', 'General'], required: true },
      { key: 'priority', label: 'Priority', type: 'select', options: ['URGENT', 'UPCOMING', 'INFO'], required: true },
      { key: 'dueDate', label: 'Due date', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', options: ['OPEN', 'IN_PROGRESS', 'RESOLVED'], required: true },
      { key: 'recordDate', label: 'Created date', type: 'date' },
      { key: 'details', label: 'What needs attention?', type: 'textarea' },
    ],
  },
  staff: {
    title: 'Staff directory', endpoint: 'staff', dateKey: 'recordDate',
    fields: [
      { key: 'title', label: 'Full name', required: true },
      { key: 'role', label: 'Role', required: true },
      { key: 'email', label: 'Email', type: 'email', required: true },
      { key: 'phone', label: 'Phone' },
      { key: 'status', label: 'Status', type: 'select', options: ['ACTIVE', 'ON_LEAVE', 'INACTIVE'], required: true },
      { key: 'details', label: 'Team notes', type: 'textarea' },
    ],
  },
  donations: {
    title: 'Donations', endpoint: 'donations', dateKey: 'recordDate',
    fields: [
      { key: 'title', label: 'Donor / organization', required: true },
      { key: 'amount', label: 'Amount', type: 'number', min: 0.01, step: '0.01', required: true },
      { key: 'currency', label: 'Currency', type: 'select', options: ['RWF', 'USD'], required: true },
      { key: 'purpose', label: 'Purpose', required: true },
      { key: 'recordDate', label: 'Received date', type: 'date', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['RECEIVED', 'PLEDGED', 'ALLOCATED', 'PRESENTATION_APPROVED', 'DEMO_CONFIRMED'], required: true },
      { key: 'details', label: 'Notes', type: 'textarea' },
    ],
  },
  sponsors: {
    title: 'Sponsors & partners', endpoint: 'sponsors', dateKey: 'recordDate',
    fields: [
      { key: 'title', label: 'Partner name', required: true },
      { key: 'email', label: 'Contact email', type: 'email' },
      { key: 'supportArea', label: 'Support area', required: true },
      { key: 'monthlyAmount', label: 'Monthly pledge', type: 'number', min: 0, step: '0.01' },
      { key: 'currency', label: 'Currency', type: 'select', options: ['RWF', 'USD'] },
      { key: 'status', label: 'Status', type: 'select', options: ['ACTIVE', 'PAUSED', 'COMPLETED', 'PRESENTATION_APPROVED', 'DEMO_ONLY'], required: true },
      { key: 'details', label: 'Notes', type: 'textarea' },
    ],
  },
  'family-care': {
    title: 'Family care', endpoint: 'family-care', dateKey: 'reviewDate',
    fields: [
      { key: 'title', label: 'Care plan title', required: true },
      { key: 'childId', label: 'Child', type: 'child', required: true },
      { key: 'caregiverName', label: 'Caregiver', required: true },
      { key: 'placementType', label: 'Placement type', type: 'select', options: ['Kinship care', 'Foster care', 'Reunification support', 'Other'], required: true },
      { key: 'recordDate', label: 'Plan date', type: 'date' },
      { key: 'reviewDate', label: 'Next review', type: 'review' },
      { key: 'status', label: 'Status', type: 'select', options: ['ACTIVE', 'SCHEDULED', 'REVIEW', 'CLOSED'], required: true },
      { key: 'details', label: 'Care notes', type: 'textarea' },
    ],
  },
};

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase();
}

function downloadCsv(filename, rows) {
  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const escapeCell = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = [
    columns.map(escapeCell).join(','),
    ...rows.map(row => columns.map(column => escapeCell(row[column])).join(',')),
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function titleFor(section) {
  return section === 'overview' ? 'Dashboard'
    : section === 'children' ? 'Children'
    : section === 'inquiries' ? 'Inquiries'
    : section === 'family-care' ? 'Family care'
      : section === 'profile' ? 'My Profile'
        : section === 'reports' ? 'Reports'
          : section === 'report-center' ? 'Report Center'
            : recordConfig[section]?.title || 'Access requests';
}

export default function Workspace({ api, user, onLogout }) {
  const [activePage, setActivePage] = useState('overview');
  const [children, setChildren] = useState([]);
  const [records, setRecords] = useState({});
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [selectedReport, setSelectedReport] = useState('children');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const isAdmin = user.role === 'ADMIN';

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const endpoints = ['children', 'health', 'education', 'alerts', 'family-care'];
      if (isAdmin) endpoints.push('staff', 'donations', 'sponsors', 'inquiries');
      const [childRows, ...recordLists] = await Promise.all([
        api('/children'),
        ...endpoints.slice(1).map(endpoint => api(`/records/${endpoint}`)),
      ]);
      setChildren(childRows);
      setRecords(Object.fromEntries(endpoints.slice(1).map((endpoint, index) => [endpoint, recordLists[index]])));
      if (isAdmin) setAccounts(await api('/auth/staff-accounts'));
    } catch (loadError) {
      setError(loadError.message || 'Could not load workspace records.');
    } finally {
      setLoading(false);
    }
  }, [api, isAdmin]);

  useEffect(() => { loadWorkspace(); }, [loadWorkspace]);

  const visiblePages = pages.map(group => ({
    ...group,
    items: group.items.filter(item => !item.admin || isAdmin),
  })).filter(group => group.items.length);

  const activeRecords = records[activePage] || [];
  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return activeRecords;
    return activeRecords.filter(record => JSON.stringify(record).toLowerCase().includes(term));
  }, [activeRecords, search]);

  const childNames = useMemo(() => new Map(children.map(child => [child.id, child.fullName])), [children]);
  const filteredChildren = useMemo(() => children.filter(child => {
    const matchesSearch = !search || child.fullName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || child.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [children, search, statusFilter]);

  function displayDetails(record, section) {
    if (section === 'health') return `${record.recordType}, ${childNames.get(record.childId) || 'Child profile'}`;
    if (section === 'education') return `${record.school}, ${record.gradeLevel}, ${record.attendancePercent}% attendance`;
    if (section === 'alerts') return `${record.category}, ${record.priority === 'INFO' ? 'for information' : record.priority.toLowerCase()}`;
    if (section === 'staff') return record.role;
    if (section === 'donations') return `${record.purpose}: ${Number(record.amount).toLocaleString('en')} ${record.currency}`;
    if (section === 'sponsors') return `${record.supportArea}: ${Number(record.monthlyAmount || 0).toLocaleString('en')} ${record.currency || 'RWF'} a month`;
    if (section === 'family-care') return `${record.placementType}: ${childNames.get(record.childId) || 'Child profile'} with ${record.caregiverName}`;
    if (section === 'inquiries') return `${record.topic}: ${record.message}`;
    return record.details || '';
  }

  async function saveChild(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.dateOfBirth || data.dateOfBirth >= dayString()) {
      setError('Date of birth must be earlier than today.');
      setBusy(false);
      return;
    }
    const editing = modal?.record;
    const review = resolveReviewDate(data.nextReview, editing?.nextReview);
    if (review.error) {
      setError(review.error);
      setBusy(false);
      return;
    }
    data.nextReview = review.value;
    try {
      await api(editing ? `/children/${editing.id}` : '/children', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(data),
      });
      setModal(null);
      setNotice(editing ? 'Child profile updated.' : 'Child profile added.');
      await loadWorkspace();
    } catch (saveError) {
      setError(saveError.message || 'Could not save child profile.');
    } finally {
      setBusy(false);
    }
  }

  async function saveRecord(event) {
    event.preventDefault();
    const section = modal.section;
    const config = recordConfig[section];
    const form = event.currentTarget;
    const formData = new FormData(form);
    const data = {};
    for (const field of config.fields) {
      const value = formData.get(field.key);
      if (field.type === 'number' || field.type === 'child') data[field.key] = value === '' ? null : Number(value);
      else data[field.key] = value === '' ? null : value;
    }
    if (section === 'family-care') {
      const review = resolveReviewDate(data.reviewDate, modal.record?.reviewDate);
      if (review.error) {
        setError(review.error);
        return;
      }
      data.reviewDate = review.value;
    }
    if (section === 'family-care' && data.recordDate && data.reviewDate && data.reviewDate < data.recordDate) {
      setError('Next review date cannot be earlier than the plan date.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const editing = modal.record;
      await api(editing ? `/records/${config.endpoint}/${editing.id}` : `/records/${config.endpoint}`, {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(data),
      });
      setModal(null);
      setNotice(editing ? 'Record updated.' : 'Record added.');
      await loadWorkspace();
    } catch (saveError) {
      setError(saveError.message || 'Could not save this record.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteItem(section, item) {
    if (!window.confirm(`Remove "${item.title || item.fullName}"?`)) return;
    setError('');
    try {
      if (section === 'children') await api(`/children/${item.id}`, { method: 'DELETE' });
      else await api(`/records/${recordConfig[section].endpoint}/${item.id}`, { method: 'DELETE' });
      setNotice('Record removed.');
      await loadWorkspace();
    } catch (deleteError) {
      setError(deleteError.message || 'Could not remove this record.');
    }
  }

  async function changeAccountAccess(account, role, status) {
    setError('');
    try {
      await api(`/auth/staff-accounts/${account.id}/access`, {
        method: 'PUT',
        body: JSON.stringify({ role, status }),
      });
      setNotice('Staff access updated.');
      setAccounts(await api('/auth/staff-accounts'));
    } catch (accessError) {
      setError(accessError.message || 'Could not update staff access.');
    }
  }

  function openCreate(section = activePage) {
    setError('');
    setModal(section === 'children' ? { section, record: null } : { section, record: null });
  }

  function openEdit(section, record) {
    setError('');
    setModal({ section, record });
  }

  function renderField(field, record = {}) {
    const value = record[field.key] ?? '';
    const common = { name: field.key, required: field.required, defaultValue: value, key: field.key };
    const onChange = field.key === 'recordDate' && modal.section === 'family-care'
      ? event => {
        const reviewDate = event.currentTarget.form?.elements.namedItem('reviewDate');
        if (reviewDate instanceof HTMLInputElement) reviewDate.min = earliestReview(event.currentTarget.value);
      }
      : undefined;
    if (field.type === 'review') return <NextReviewField key={field.key} name={field.key} saved={record[field.key]} planDate={record.recordDate} />;
    if (field.type === 'textarea') return <label className="form-field" key={field.key}>{field.label}<textarea {...common} rows={3} maxLength={1200} /></label>;
    if (field.type === 'select') return <label className="form-field" key={field.key}>{field.label}<select {...common}><option value="">Select…</option>{field.options.map(option => <option key={option} value={option}>{option === option.toUpperCase() ? option.replaceAll('_', ' ').toLowerCase() : option}</option>)}</select></label>;
    if (field.type === 'child') return <label className="form-field" key={field.key}>{field.label}<select {...common}><option value="">Choose a child…</option>{children.map(child => <option key={child.id} value={child.id}>{child.fullName}</option>)}</select></label>;
    return <label className="form-field" key={field.key}>{field.label}<input {...common} type={field.type || 'text'} min={field.min} max={field.max} step={field.step} maxLength={field.type === 'number' ? undefined : 180} onChange={onChange} /></label>;
  }

  const reportDatasets = [
    { id: 'children', label: 'Children', rows: children },
    { id: 'health', label: 'Health', rows: records.health || [] },
    { id: 'education', label: 'Education', rows: records.education || [] },
    { id: 'alerts', label: 'Alerts', rows: records.alerts || [] },
    { id: 'family-care', label: 'Family care', rows: records['family-care'] || [] },
    { id: 'staff', label: 'Staff', rows: records.staff || [] },
    { id: 'donations', label: 'Donations', rows: records.donations || [] },
    { id: 'sponsors', label: 'Sponsors', rows: records.sponsors || [] },
    { id: 'inquiries', label: 'Inquiries', rows: records.inquiries || [] },
  ].filter(dataset => isAdmin || ['children', 'health', 'education', 'alerts', 'family-care'].includes(dataset.id));
  const chosenReport = reportDatasets.find(dataset => dataset.id === selectedReport) || reportDatasets[0];
  const wellbeingParts = [
    { label: 'Current health', value: (records.health || []).filter(row => ['CURRENT', 'COMPLETED'].includes(row.status)).length },
    { label: 'Health follow-up', value: (records.health || []).filter(row => ['FOLLOW_UP', 'URGENT'].includes(row.status)).length },
    { label: 'On-track learning', value: (records.education || []).filter(row => ['ON_TRACK', 'COMPLETED'].includes(row.status)).length },
    { label: 'Learning review', value: (records.education || []).filter(row => ['REVIEW', 'SUPPORT_NEEDED'].includes(row.status)).length },
    { label: 'Family care plans', value: (records['family-care'] || []).filter(row => row.status !== 'CLOSED').length },
  ];
  const supportRecordedRwf = (records.donations || [])
    .filter(row => row.currency === 'RWF' && ['RECEIVED', 'PRESENTATION_APPROVED', 'DEMO_CONFIRMED'].includes(row.status))
    .reduce((total, row) => total + (Number(row.amount) || 0), 0);
  const monthlySponsorshipRwf = (records.sponsors || [])
    .filter(row => row.currency === 'RWF' && ['ACTIVE', 'PRESENTATION_APPROVED', 'DEMO_ONLY'].includes(row.status))
    .reduce((total, row) => total + (Number(row.monthlyAmount) || 0), 0);

  return (
    <div className="workspace-shell">
      {mobileNav && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`workspace-sidebar${mobileNav ? ' workspace-sidebar-open' : ''}`}>
        <button className="workspace-brand" onClick={() => setActivePage('overview')}><Logo /><span><strong>Hope Haven</strong><small>Child welfare, Kigali</small></span></button>
        <nav className="workspace-nav" aria-label="Staff workspace">
          {visiblePages.map(group => <div className="nav-group" key={group.section}><p className="nav-heading">{group.section}</p>{group.items.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-link${activePage === id ? ' nav-link-active' : ''}`} onClick={() => { setActivePage(id); setMobileNav(false); setSearch(''); setStatusFilter('ALL'); setError(''); }}><Icon size={20} /><span>{label}</span>{id === 'alerts' && records.alerts?.length > 0 && <span className="nav-count">{records.alerts.filter(alert => alert.status !== 'RESOLVED').length}</span>}</button>)}</div>)}
        </nav>
        <div className="workspace-profile"><span className="topbar-avatar">{initials(user.fullName)}</span><span><strong>{user.fullName}</strong><small>{user.role === 'ADMIN' ? 'Administrator' : 'Staff member'}</small></span><button aria-label="Sign out" onClick={onLogout}><LogOut size={17} /></button></div>
      </aside>

      <main className="workspace-main">
        <header className="workspace-topbar">
          <button className="mobile-menu-button" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={21} /></button>
                    <label className="workspace-search"><Search size={16} /><input type="search" value={search} aria-label="Search" placeholder="Search children or this list"
            onChange={event => { setSearch(event.target.value); if (activePage !== 'children' && !recordConfig[activePage] && activePage !== 'inquiries') setActivePage('children'); }} /></label>
          <button className="topbar-alert-button" onClick={() => setActivePage('alerts')} aria-label="Open alerts"><Bell size={18} /><span>{records.alerts?.filter(alert => alert.status !== 'RESOLVED').length || ''}</span></button>
          <div className="profile-menu-wrap">
            <button className="user-chip" aria-expanded={profileMenuOpen} onClick={() => setProfileMenuOpen(open => !open)}><span className="topbar-avatar">{initials(user.fullName)}</span><span><strong>{user.fullName}</strong><small>{user.role === 'ADMIN' ? 'Administrator' : 'Staff'}</small></span><ChevronDown size={16} /></button>
            {profileMenuOpen && <div className="profile-menu"><button onClick={() => { setActivePage('profile'); setProfileMenuOpen(false); }}>My Profile</button><button onClick={onLogout}>Sign out</button></div>}
          </div>
        </header>

        <div className="workspace-content">
          {(error || notice) && <div className={`workspace-message${error ? ' workspace-message-error' : ''}`} role={error ? 'alert' : 'status'}>{error || notice}{notice && <button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15} /></button>}</div>}

          {activePage === 'overview' ? (
            <Dashboard
              user={user} isAdmin={isAdmin} loading={loading} children={children} records={records} careParts={wellbeingParts}
              supportRecorded={supportRecordedRwf} monthlySponsorship={monthlySponsorshipRwf}
              onOpenPage={setActivePage} onOpenChild={child => openEdit('children', child)} onCreate={openCreate}
            />
          ) : activePage === 'profile' ? (
            <ProfilePage user={user} />
          ) : activePage === 'reports' ? (
            <ReportsPage children={children} records={records} loading={loading} />
          ) : activePage === 'report-center' ? (
            <ReportCenter
              datasets={reportDatasets}
              selected={chosenReport}
              onSelect={setSelectedReport}
              onDownload={() => chosenReport && downloadCsv(`hope-haven-${chosenReport.id}.csv`, chosenReport.rows)}
            />
          ) : activePage === 'children' ? (
            <section className="workspace-list">
              <PageTop title="Children in our care" text="Private profiles for authorized care-team members." scene="children"><button className="button-primary" onClick={() => openCreate('children')}><Plus size={19} /> Add child</button></PageTop>
              <div className="record-filter-toolbar"><label><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search children…" /></label><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter children by status"><option value="ALL">All statuses</option>{[...new Set(children.map(child => child.status).filter(Boolean))].map(status => <option key={status} value={status}>{status.replaceAll('_', ' ').toLowerCase()}</option>)}</select><span>{filteredChildren.length} {filteredChildren.length === 1 ? 'record' : 'records'}</span></div>
              {loading && !children.length ? <p className="table-state"><LoaderCircle className="spin" /></p> : <ChildCards children={filteredChildren} onOpen={child => openEdit('children', child)} onRemove={child => deleteItem('children', child)} />}
              {!loading && children.length > 0 && !filteredChildren.length && <Empty title="No child matches">Try another name, or choose all statuses.</Empty>}
              {!loading && !children.length && <Empty title="No child profiles yet">Choose “Add child” to create the first one.</Empty>}
            </section>
          ) : activePage === 'accounts' ? (
            <section className="workspace-list">
              <PageTop title="Staff access requests" text="Approve access before a staff account can enter the private workspace. Admin roles are assigned only here." scene="door" />
              <div className="record-table"><div className="record-table-head account-head"><span>Name</span><span>Email</span><span>Role</span><span>Status</span><span>Actions</span></div>
                {accounts.map(account => <div className="record-table-row account-row" key={account.id}><strong>{account.fullName}</strong><span>{account.email}</span><select value={account.role} onChange={event => changeAccountAccess(account, event.target.value, account.status)}><option value="STAFF">Staff</option><option value="ADMIN">Admin</option></select><select value={account.status} onChange={event => changeAccountAccess(account, account.role, event.target.value)}><option value="PENDING">Pending</option><option value="ACTIVE">Active</option><option value="DISABLED">Disabled</option></select><span className={`status-pill status-${account.status.toLowerCase()}`}>{account.status.toLowerCase()}</span></div>)}
                {!accounts.length && <Empty title="No access requests">New staff accounts wait here for approval.</Empty>}
              </div>
            </section>
          ) : (
            <RecordList
              section={activePage}
              title={titleFor(activePage)}
              records={filteredRecords}
              loading={loading}
              search={search}
              onSearch={setSearch}
              statusFilter={statusFilter}
              onStatusFilter={setStatusFilter}
              canAdd={activePage !== 'inquiries'}
              onAdd={() => openCreate(activePage)}
              onEdit={record => openEdit(activePage, record)}
              onDelete={record => deleteItem(activePage, record)}
              getDetails={record => displayDetails(record, activePage)}
              isAdmin={isAdmin}
              children={children}
            />
          )}
        </div>
        <footer className="workspace-footer"><span>© 2026 Hope Haven, Children Welfare Management System</span><span>Design credit: Igiraneza Diane</span></footer>
      </main>

      {modal && <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setModal(null)}><div className="modal-card">
        <div className="modal-header"><div><h2>{modal.section === 'children' ? (modal.record ? 'Update child profile' : 'Register a child') : `${modal.record ? 'Update' : 'Add'} ${recordConfig[modal.section]?.title?.toLowerCase() || 'record'}`}</h2><p>Enter only information needed for care and follow-up.</p></div><button className="icon-button" onClick={() => setModal(null)} aria-label="Close"><X size={20} /></button></div>
        {modal.section === 'children' ? <form className="child-form" onSubmit={saveChild}>
          <ImageUpload currentImage={modal.record?.photoUrl} onUploadSuccess={url => { const input = document.querySelector('input[name="photoUrl"]'); if (input) input.value = url; }} />
          <input type="hidden" name="photoUrl" defaultValue={modal.record?.photoUrl || ''} />
          <label className="form-field">Full name<input name="fullName" defaultValue={modal.record?.fullName || ''} required maxLength={100} /></label>
          <label className="form-field">Date of birth<input name="dateOfBirth" type="date" defaultValue={modal.record?.dateOfBirth || ''} max={dayString(-1)} required /></label>
          <label className="form-field">Gender<select name="gender" defaultValue={modal.record?.gender || ''} required><option value="">Select…</option><option value="GIRL">Girl</option><option value="BOY">Boy</option><option value="OTHER">Other</option></select></label>
          <label className="form-field">School<input name="school" defaultValue={modal.record?.school || ''} maxLength={120} /></label>
          <label className="form-field">Education level<input name="educationLevel" defaultValue={modal.record?.educationLevel || ''} maxLength={80} /></label>
          <label className="form-field">Family care status<select name="familyCareStatus" defaultValue={modal.record?.familyCareStatus || ''}><option value="">Not recorded</option><option>Kinship care</option><option>Foster care</option><option>Reunification support</option><option>Adopted</option></select></label>
          <label className="form-field">Disability / support needs<input name="disability" defaultValue={modal.record?.disability || ''} maxLength={120} /></label>
          <label className="form-field">Health summary<textarea name="healthSummary" defaultValue={modal.record?.healthSummary || ''} maxLength={500} rows={3} /></label>
          <label className="form-field">Family care notes<textarea name="familyCareNotes" defaultValue={modal.record?.familyCareNotes || ''} maxLength={500} rows={3} /></label>
          <NextReviewField name="nextReview" saved={modal.record?.nextReview} />
          <label className="form-field">Status<select name="status" defaultValue={modal.record?.status || 'ACTIVE'}><option value="ACTIVE">Active</option><option value="REUNITED">Reunited</option><option value="TRANSFERRED">Transferred</option></select></label>
          <ModalError error={error} />
          <div className="modal-footer"><button type="button" className="button-quiet" onClick={() => setModal(null)}>Cancel</button><button type="submit" className="button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save child profile'}</button></div>
        </form> : <form className="child-form" onSubmit={saveRecord}>
          {recordConfig[modal.section]?.fields.map(field => renderField(field, modal.record || {}))}
          <ModalError error={error} />
          <div className="modal-footer"><button type="button" className="button-quiet" onClick={() => setModal(null)}>Cancel</button><button type="submit" className="button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save record'}</button></div>
        </form>}
      </div></div>}
    </div>
  );
}

function ModalError({ error }) {
  return error ? <p className="form-message form-error" role="alert">{error}</p> : null;
}

const SCENE_OF = { health: 'health', education: 'education', alerts: 'alerts', staff: 'staff', donations: 'donations', sponsors: 'sponsors', 'family-care': 'family', inquiries: 'letters' };
const INTROS = {
  health: 'Check-ups, care plans and the follow-up that comes next.', education: 'School, attendance and progress, term by term.',
  alerts: 'What needs attention, and by when.', staff: 'The adults around the children.', donations: 'Support that has been received or promised.',
  sponsors: 'Partners who support the children every month.', 'family-care': 'Plans with caregivers and families.', inquiries: 'Messages received from the public contact form.',
};

function RecordList({
  section, title, records, loading, search, onSearch, statusFilter, onStatusFilter,
  canAdd, onAdd, onEdit, onDelete, getDetails, isAdmin, children
}) {
  const editable = section !== 'inquiries' && (isAdmin || !['staff', 'donations', 'sponsors'].includes(section));
  const statuses = [...new Set(records.map(record => record.status).filter(Boolean))];
  const visibleRecords = records.filter(record => statusFilter === 'ALL' || record.status === statusFilter);
  const RecordIcon = {
    health: Heart,
    education: BookOpen,
    alerts: AlertTriangle,
    staff: Briefcase,
    donations: Gift,
    sponsors: HeartHandshake,
    'family-care': Home,
    inquiries: CircleHelp,
  }[section] || FileSpreadsheet;
  return (
    <section className="workspace-list">
      <PageTop title={title} text={INTROS[section]} scene={SCENE_OF[section]}>{canAdd && <button className="button-primary" onClick={onAdd}><Plus size={19} /> {section === 'alerts' ? 'Add alert' : 'Add record'}</button>}</PageTop>
      <div className="record-filter-toolbar"><label><Search size={16} /><input value={search} onChange={event => onSearch(event.target.value)} placeholder={`Search ${title.toLowerCase()}…`} /></label><select value={statusFilter} onChange={event => onStatusFilter(event.target.value)} aria-label={`Filter ${title} by status`}><option value="ALL">All statuses</option>{statuses.map(status => <option key={status} value={status}>{status.replaceAll('_', ' ').toLowerCase()}</option>)}</select><span>{visibleRecords.length} {visibleRecords.length === 1 ? 'record' : 'records'}</span></div>
      <div className="record-table"><div className="record-table-head"><span>Record</span><span>Details</span><span>Date / follow-up</span><span>Status</span><span>Actions</span></div>
        {loading ? <p className="table-state"><LoaderCircle className="spin" /></p> : visibleRecords.map(record => <div className="record-table-row" key={record.id}><span className="record-title">{children.some(child => child.id === record.childId) ? <ChildFace child={children.find(child => child.id === record.childId)} /> : section === 'staff' ? <span className="topbar-avatar">{initials(record.title)}</span> : <span className={`record-icon record-icon-${section}`}><RecordIcon size={20} /></span>}<span className="record-title-copy"><strong>{record.title || record.name}</strong><small>{record.email || ''}</small></span></span><span className="record-detail">{getDetails(record)}{record.details && record.details !== record.role && <small>{record.details}</small>}</span><span>{displayDate(record.dueDate || record.followUpDate || record.reviewDate || record.receivedAt || record.recordDate)}</span><span><span className={`status-pill status-${String(record.status || 'NEW').toLowerCase()}`}>{(record.status || 'NEW').replaceAll('_', ' ').toLowerCase()}</span></span><span className="row-actions">{editable && <><button className="open-record-button" onClick={() => onEdit(record)}>Open</button><button title="Remove record" onClick={() => onDelete(record)}><X size={16} /></button></>}</span></div>)}
        {!loading && records.length > 0 && !visibleRecords.length && <Empty title="Nothing matches">Try another word, or choose all statuses.</Empty>}
        {!loading && !records.length && <Empty title={search ? 'Nothing matches' : 'Nothing here yet'}>{search ? 'Try another word.' : canAdd ? 'Records you add appear here.' : 'New messages appear here.'}</Empty>}
      </div>
    </section>
  );
}

function ProfilePage({ user }) {
  return (
    <section className="workspace-list">
      <PageTop title="My Profile" text="Your Hope Haven workspace identity and access level." scene="staff" />
      <article className="profile-card workspace-card">
        <span className="profile-avatar">{initials(user.fullName)}</span>
        <div><h2>{user.fullName}</h2><p>{user.email}</p><span className="status-pill">{user.role === 'ADMIN' ? 'Administrator' : 'Staff member'}</span></div>
      </article>
    </section>
  );
}

function ReportsPage({ children, records, loading }) {
  const donations = records.donations || [];
  const currencies = [...new Set(donations.map(item => item.currency).filter(Boolean))];
  const [selectedCurrency, setSelectedCurrency] = useState(currencies[0] || 'RWF');
  const currency = currencies.includes(selectedCurrency) ? selectedCurrency : currencies[0] || 'RWF';
  const countedDonationStatuses = ['RECEIVED', 'PRESENTATION_APPROVED', 'DEMO_CONFIRMED'];
  const totalRecordedSupport = donations
    .filter(item => countedDonationStatuses.includes(item.status) && item.currency === currency)
    .reduce((total, item) => total + (Number(item.amount) || 0), 0);
  const monthlyCommitments = (records.sponsors || [])
    .filter(item => ['ACTIVE', 'PRESENTATION_APPROVED', 'DEMO_ONLY'].includes(item.status) && item.currency === currency)
    .reduce((total, item) => total + (Number(item.monthlyAmount) || 0), 0);
  const healthFollowUps = (records.health || []).filter(item => ['FOLLOW_UP', 'URGENT'].includes(item.status)).length;
  const openAlerts = (records.alerts || []).filter(item => item.status !== 'RESOLVED').length;
  const carePlans = (records['family-care'] || []).filter(item => item.status !== 'CLOSED').length;
  const registrationCutoff = new Date();
  registrationCutoff.setMonth(registrationCutoff.getMonth() - 6);
  const recentRegistrations = children.filter(child => child.createdAt && new Date(child.createdAt) >= registrationCutoff).length;
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const amount = donations
      .filter(item => countedDonationStatuses.includes(item.status) && item.currency === currency && String(item.recordDate || '').slice(0, 7) === key)
      .reduce((total, item) => total + (Number(item.amount) || 0), 0);
    return { label: date.toLocaleDateString('en', { month: 'short' }), amount };
  });
  const chartMax = Math.max(...months.map(month => month.amount), 1);
  const formatAmount = amount => new Intl.NumberFormat('en', { maximumFractionDigits: 0 }).format(amount);

  return (
    <section className="workspace-list">
      <PageTop title="Reports" text="A practical snapshot of registrations, care follow-ups, and recorded support." scene="reports" />
      <div className="reports-layout">
        <article className="workspace-card impact-card">
          <div className="card-heading"><div><h2>At a glance</h2></div></div>
          {loading ? <LoaderCircle className="spin" /> : <>
            <div className="summary-row"><span>Child profiles</span><strong>{children.length}</strong></div>
            <div className="summary-row"><span>New registrations, 6 months</span><strong>{recentRegistrations}</strong></div>
            <div className="summary-row"><span>Health follow-ups</span><strong>{healthFollowUps}</strong></div>
            <div className="summary-row"><span>Education updates</span><strong>{(records.education || []).length}</strong></div>
            <div className="summary-row"><span>Active family care plans</span><strong>{carePlans}</strong></div>
            <div className="summary-row"><span>Open alerts</span><strong>{openAlerts}</strong></div>
            <div className="summary-row"><span>Support recorded ({currency})</span><strong>{formatAmount(totalRecordedSupport)}</strong></div>
            <div className="summary-row"><span>Monthly sponsorship commitments ({currency})</span><strong>{formatAmount(monthlyCommitments)}</strong></div>
          </>}
        </article>
        <article className="workspace-card donation-chart-card">
          <div className="card-heading"><div><h2>Support in the last 6 months</h2></div>
            {currencies.length > 1 && <select className="report-currency" value={currency} onChange={event => setSelectedCurrency(event.target.value)} aria-label="Donation currency">{currencies.map(code => <option key={code}>{code}</option>)}</select>}
          </div>
          {loading ? <LoaderCircle className="spin" /> : (
            <div className="bar-chart" role="img" aria-label={`Recorded support in ${currency} over the last six months`}>
              {months.map(month => <div className="bar-chart-column" key={month.label}>
                <span className="bar-chart-value">{month.amount ? formatAmount(month.amount) : ''}</span>
                <span className="bar-chart-track"><span className="bar-chart-fill" style={{ height: `${Math.max(month.amount / chartMax * 100, month.amount ? 8 : 0)}%` }} /></span>
                <span className="bar-chart-label">{month.label}</span>
              </div>)}
            </div>
          )}
          <p className="empty-note">Includes approved presentation records; this is not confirmation of an external payment. Monthly commitments are shown separately.</p>
        </article>
      </div>
    </section>
  );
}

function ReportCenter({ datasets, selected, onSelect, onDownload }) {
  return (
    <section className="workspace-list">
      <PageTop title="Report Center" text="Choose a workspace dataset and export its current records as a CSV spreadsheet." scene="letters" />
      <article className="workspace-card report-center-card">
        <label className="form-field">Dataset to export
          <select value={selected?.id || ''} onChange={event => onSelect(event.target.value)}>
            {datasets.map(dataset => <option key={dataset.id} value={dataset.id}>{dataset.label}</option>)}
          </select>
        </label>
        <div className="report-export-summary">
          <span className="report-export-icon"><FileSpreadsheet size={22} /></span>
          <span><strong>{selected?.label || 'No dataset selected'}</strong><small>{selected?.rows.length || 0} records, CSV format</small></span>
          <button className="button-primary" type="button" onClick={onDownload} disabled={!selected || !selected.rows.length}><Download size={16} /> Download CSV</button>
        </div>
        {!selected?.rows.length && <p className="empty-note">This dataset has no records to export yet.</p>}
      </article>
    </section>
  );
}
