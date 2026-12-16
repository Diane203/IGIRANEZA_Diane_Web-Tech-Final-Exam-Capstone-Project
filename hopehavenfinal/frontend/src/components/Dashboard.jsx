import { AlertTriangle, ArrowRight, Cake, CalendarDays, Gift, GraduationCap, Heart, HeartHandshake, Home, PieChart, UserRound, UsersRound } from 'lucide-react';
import ChildFace from './ChildFace';
import PageTop from './PageTop';
import { daysUntil, displayDate, nextBirthday } from '../dates';

const MAX_FACES = 14;

/** How many children a statement is true for: those children in colour, the others faded. */
function FaceRow({ icon: Icon, label, children, holds }) {
  const count = children.filter(holds).length;
  return (
    <div className="face-row">
      <span className="face-row-label"><Icon size={20} aria-hidden="true" />{label}</span>
      {children.length <= MAX_FACES
        ? <span className="faces" aria-hidden="true">{children.map(child => <ChildFace key={child.id} child={child} title={child.fullName} className={holds(child) ? '' : 'faded'} />)}</span>
        : <span className="meter" aria-hidden="true"><i style={{ width: `${count / children.length * 100}%` }} /></span>}
      <strong>{count}<small> of {children.length}</small></strong>
    </div>
  );
}

const inDays = days => (days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`);
const money = amount => new Intl.NumberFormat('en', { maximumFractionDigits: 0 }).format(amount);

export default function Dashboard({ user, isAdmin, loading, children, records, supportRecorded, monthlySponsorship, careParts, onOpenPage, onOpenChild, onCreate }) {
  const urgent = new Set((records.health || []).filter(row => row.status === 'URGENT').map(row => row.childId));
  const withFamily = new Set((records['family-care'] || []).filter(row => row.status !== 'CLOSED').map(row => row.childId));
  const alerts = (records.alerts || []).filter(alert => alert.status !== 'RESOLVED').slice(0, 4);
  const current = children.filter(child => child.status === 'ACTIVE');
  const birthdays = current.filter(child => child.dateOfBirth).map(child => ({ child, ...nextBirthday(child.dateOfBirth) })).sort((a, b) => a.days - b.days).slice(0, 3);
  const reviews = current.filter(child => child.nextReview && daysUntil(child.nextReview) >= 0).sort((a, b) => a.nextReview.localeCompare(b.nextReview)).slice(0, 4);
  const activity = [...(records.health || []).map(row => ({ ...row, section: 'health' })), ...(records.education || []).map(row => ({ ...row, section: 'education' }))]
    .sort((a, b) => String(b.recordDate || '').localeCompare(String(a.recordDate || ''))).slice(0, 4);
  const childOf = id => children.find(child => child.id === id);
  const most = Math.max(1, ...careParts.map(part => part.value));

  return (
    <section className="workspace-dashboard">
      <PageTop title={`Welcome back, ${user.fullName.split(' ')[0]}.`} text="Here is how the children are doing today." scene="welcome" />
      <article className="workspace-card children-today">
        <div className="card-heading"><h2>Our children</h2><button className="text-link" onClick={() => onOpenPage('children')}>Open all profiles <ArrowRight size={17} /></button></div>
        {loading && !children.length ? <p className="empty-note">Loading the children…</p> : !children.length ? <p className="empty-note">No child profiles yet. Add the first one below.</p> : <>
          <FaceRow icon={UsersRound} label="Active profiles" children={children} holds={child => child.status === 'ACTIVE'} />
          <FaceRow icon={Heart} label="No urgent health flag" children={children} holds={child => !urgent.has(child.id)} />
          <FaceRow icon={GraduationCap} label="School on profile" children={children} holds={child => Boolean(child.school?.trim())} />
          <FaceRow icon={Home} label="Active family care plan" children={children} holds={child => withFamily.has(child.id)} />
        </>}
      </article>

      <div className="dashboard-grid">
        <article className="workspace-card">
          <div className="card-heading"><h2>Alerts and next steps</h2><button className="text-link" onClick={() => onOpenPage('alerts')}>View all <ArrowRight size={17} /></button></div>
          {alerts.map(alert => <div className="alert-row" key={alert.id}><span className={`priority-mark priority-${alert.priority?.toLowerCase()}`}><AlertTriangle size={20} /></span><span><strong>{alert.title}</strong><small>{alert.category}, due {displayDate(alert.dueDate)}</small></span><span className={`status-pill status-${alert.priority?.toLowerCase()}`}>{alert.priority?.toLowerCase()}</span></div>)}
          {!loading && !alerts.length && <p className="empty-note">Nothing needs attention right now.</p>}
        </article>
        <article className="workspace-card birthday-card">
          <div className="card-heading"><h2><Cake size={22} aria-hidden="true" /> Next birthdays</h2></div>
          {birthdays.map(({ child, age, date, days }) => <button className="child-line" key={child.id} onClick={() => onOpenChild(child)}><ChildFace child={child} /><span><strong>{child.fullName}</strong><small>Turns {age} on {date}</small></span><em>{inDays(days)}</em></button>)}
          {!loading && !birthdays.length && <p className="empty-note">Birthdays appear when profiles have a date of birth.</p>}
        </article>
      </div>

      <div className="dashboard-grid">
        <article className="workspace-card">
          <div className="card-heading"><h2><CalendarDays size={22} aria-hidden="true" /> Reviews coming up</h2></div>
          {reviews.map(child => <button className="child-line" key={child.id} onClick={() => onOpenChild(child)}><ChildFace child={child} /><span><strong>{child.fullName}</strong><small>{displayDate(child.nextReview)}</small></span><em>{inDays(daysUntil(child.nextReview))}</em></button>)}
          {!loading && !reviews.length && <p className="empty-note">No review dates are planned.</p>}
        </article>
        <article className="workspace-card">
          <div className="card-heading"><h2>Quick actions</h2></div>
          <div className="quick-action-grid">
            <button onClick={() => onCreate('children')}><UsersRound size={26} /><span><strong>Add a child</strong><small>Create a private profile</small></span></button>
            <button onClick={() => onCreate('health')}><CalendarDays size={26} /><span><strong>Schedule a review</strong><small>Set a health follow-up</small></span></button>
            <button onClick={() => onOpenPage(isAdmin ? 'reports' : 'health')}><PieChart size={26} /><span><strong>{isAdmin ? 'See reports' : 'Review care records'}</strong><small>{isAdmin ? 'Support and follow-ups' : 'Check recorded updates'}</small></span></button>
            <button onClick={() => onOpenPage('profile')}><UserRound size={26} /><span><strong>My profile</strong><small>Your account and access</small></span></button>
          </div>
        </article>
      </div>

      <div className="dashboard-grid">
        <article className="workspace-card">
          <div className="card-heading"><h2>Care team activity</h2><button className="text-link" onClick={() => onOpenPage('health')}>View records <ArrowRight size={17} /></button></div>
          {activity.map(record => <div className="activity-row" key={`${record.section}-${record.id}`}>{childOf(record.childId) ? <ChildFace child={childOf(record.childId)} /> : <span className="activity-dot" />}<span><strong>{record.title}</strong><small>{[childOf(record.childId)?.fullName, displayDate(record.recordDate)].filter(Boolean).join(', ')}</small></span><span className={`status-pill status-${record.status.toLowerCase()}`}>{record.status.replaceAll('_', ' ').toLowerCase()}</span></div>)}
          {!loading && !activity.length && <p className="empty-note">No records yet.</p>}
        </article>
        <div className="dashboard-stack">
          {isAdmin && <div className="money-row">
            <article><Gift size={26} /><span>Support recorded</span><strong>{money(supportRecorded)} <small>RWF</small></strong></article>
            <article><HeartHandshake size={26} /><span>Monthly sponsorship</span><strong>{money(monthlySponsorship)} <small>RWF</small></strong></article>
          </div>}
          <article className="workspace-card">
            <div className="card-heading"><h2>Care records</h2></div>
            <ul className="care-bars">{careParts.map(part => <li key={part.label}><span>{part.label}</span><i><u style={{ width: `${part.value / most * 100}%` }} /></i><strong>{part.value}</strong></li>)}</ul>
          </article>
        </div>
      </div>
    </section>
  );
}
