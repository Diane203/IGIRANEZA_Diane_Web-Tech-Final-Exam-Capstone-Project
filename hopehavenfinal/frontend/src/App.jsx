import { useEffect, useState } from 'react';
import { ArrowRight, Heart, Menu, X } from 'lucide-react';
import {
  AboutPage, ContactPage, GalleryPage, HomePage, RegisterPage, SignInPage, SponsorPage
} from './components/PublicPages';
import Logo from './components/Logo';
import Workspace from './components/Workspace';
import { API_BASE } from './apiBase';
import { CutoutDefs } from './art/Cutouts';

const publicLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About us' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'sponsor', label: 'Sponsor' },
  { id: 'contact', label: 'Contact' },
];

async function api(path, options = {}) {
  const headers = { Accept: 'application/json', ...options.headers };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Hope Haven API is not responding. In VS Code, start “Hope Haven (MySQL)” from Run and Debug and check that MySQL is running, then retry.');
    }
    throw error;
  }
  if (response.status === 204) return null;

  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }
  if (!response.ok) {
    throw new Error(result?.message || result?.error || `Request failed (${response.status}).`);
  }
  return result;
}

export default function App() {
  const [page, setPage] = useState('home');
  const [contactTopic, setContactTopic] = useState('General inquiry');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginRole, setLoginRole] = useState('STAFF');
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSuccess, setContactSuccess] = useState('');
  const [contactBusy, setContactBusy] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    api('/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMobileMenu(false);
  }, [page]);

  function navigate(nextPage, topic) {
    setPage(nextPage);
    if (topic) setContactTopic(topic);
    if (nextPage !== 'signin') setAuthError('');
    if (nextPage !== 'signin') setAuthNotice('');
    if (nextPage !== 'register') {
      setRegisterError('');
      setRegisterSuccess('');
    }
    if (nextPage !== 'contact') {
      setContactError('');
      setContactSuccess('');
    }
  }

  async function signIn({ email, password, expectedRole }) {
    setBusy(true);
    setAuthError('');
    try {
      const signedInUser = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (signedInUser.role !== expectedRole) {
        await api('/auth/logout', { method: 'POST' });
        throw new Error(`This account is ${signedInUser.role === 'ADMIN' ? 'an administrator' : 'staff'}. Select the matching sign-in option.`);
      }
      setUser(signedInUser);
      setPage('workspace');
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function requestStaffAccess(values) {
    setBusy(true);
    setRegisterError('');
    setRegisterSuccess('');
    try {
      const result = await api('/auth/register', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setLoginEmail(values.email);
      setLoginRole('STAFF');
      setAuthNotice(result.message || 'Staff access requested. An administrator must approve your account before sign-in.');
      setPage('signin');
      return true;
    } catch (error) {
      setRegisterError(error.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submitContact(values) {
    setContactBusy(true);
    setContactError('');
    setContactSuccess('');
    try {
      await api('/contact', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setContactSuccess('Thank you. Your message has been received by the Hope Haven team.');
      return true;
    } catch (error) {
      setContactError(error.message);
      return false;
    } finally {
      setContactBusy(false);
    }
  }

  async function submitDemoSupport(values) {
    return api('/support/demo', {
      method: 'POST',
      body: JSON.stringify(values),
    });
  }

  async function submitRegistrationInterest(values) {
    setBusy(true);
    setRegisterError('');
    setRegisterSuccess('');
    try {
      await api('/contact', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setRegisterSuccess('Thank you for reaching out. We have received your interest.');
    } catch (error) {
      setRegisterError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setPage('home');
    }
  }

  function renderPage() {
    if (page === 'home') return <HomePage onNavigate={navigate} />;
    if (page === 'about') return <AboutPage onNavigate={navigate} />;
    if (page === 'gallery') return <GalleryPage onNavigate={navigate} />;
    if (page === 'sponsor') return <SponsorPage onNavigate={navigate} onDemoSupport={submitDemoSupport} />;
    if (page === 'contact') return <ContactPage onSubmit={submitContact} busy={contactBusy} error={contactError} success={contactSuccess} initialTopic={contactTopic} />;
    if (page === 'signin') return <SignInPage onSubmit={signIn} busy={busy} error={authError} notice={authNotice} initialEmail={loginEmail} initialRole={loginRole} onNavigate={navigate} />;
    if (page === 'register') return <RegisterPage onStaffRegister={requestStaffAccess} onContact={submitRegistrationInterest} busy={busy} error={registerError} success={registerSuccess} onNavigate={navigate} />;
    if (page === 'workspace' && user) return <Workspace api={api} user={user} onLogout={signOut} />;
    return <SignInPage onSubmit={signIn} busy={busy || authLoading} error={authError} onNavigate={navigate} />;
  }

  if (page === 'workspace' && authLoading) {
    return <div className="page-loading"><Heart size={25} /> Opening your Hope Haven workspace…</div>;
  }

  return (
    <div className={`site-shell${page === 'workspace' ? ' site-shell-workspace' : ''}`}>
      <CutoutDefs />
      {page !== 'workspace' && (
        <header className="site-header">
          <button className="site-brand" onClick={() => navigate('home')} aria-label="Hope Haven home"><Logo /><span>Hope Haven</span></button>
          <button className="mobile-menu-button site-menu-button" onClick={() => setMobileMenu(open => !open)} aria-label={mobileMenu ? 'Close navigation' : 'Open navigation'}>{mobileMenu ? <X size={21} /> : <Menu size={21} />}</button>
          <nav className={`site-nav${mobileMenu ? ' site-nav-open' : ''}`} aria-label="Main navigation">
            {publicLinks.map(link => <button key={link.id} className={page === link.id ? 'site-nav-active' : ''} onClick={() => navigate(link.id)}>{link.label}</button>)}
            <button className="mobile-nav-signin" onClick={() => navigate('signin')}>{user ? 'Workspace' : 'Staff sign in'}</button>
          </nav>
          <div className="site-header-actions">
            <button className="signin-link" onClick={() => navigate('signin')}>{user ? 'Workspace' : 'Staff sign in'}</button>
            <button className="button-nav" onClick={() => navigate(user ? 'workspace' : 'contact', 'Volunteer interest')}>{user ? 'Open workspace' : 'Get involved'} <ArrowRight size={15} /></button>
          </div>
        </header>
      )}

      <main className={page === 'workspace' ? 'workspace-route' : 'public-main'}>{renderPage()}</main>

      {page !== 'workspace' && (
        <footer className="site-footer">
          <div className="footer-main">
            <div className="footer-brand-column"><button className="site-brand" onClick={() => navigate('home')}><Logo /><span>Hope Haven</span></button><p>Care that keeps showing up. A thoughtful workspace for children’s wellbeing, learning, and family support.</p><span className="footer-place">Kigali, Rwanda</span></div>
            <div className="footer-link-column"><strong>Explore</strong>{publicLinks.slice(0, 3).map(link => <button key={link.id} onClick={() => navigate(link.id)}>{link.label}</button>)}</div>
            <div className="footer-link-column"><strong>Take part</strong><button onClick={() => navigate('sponsor')}>Sponsor & partner</button><button onClick={() => navigate('contact', 'Volunteer interest')}>Volunteer interest</button><button onClick={() => navigate('contact')}>Contact</button></div>
            <div className="footer-link-column"><strong>For the care team</strong><button onClick={() => navigate('signin')}>Staff sign in</button><button onClick={() => navigate('register')}>Request staff access</button><small>Staff accounts require approval. Admin access is assigned privately.</small></div>
          </div>
          <div className="footer-bottom"><span>© 2026 Hope Haven, Children Welfare Management System</span><span>Design credit: Igiraneza Diane</span><button onClick={() => navigate('contact')}>Questions? Get in touch <ArrowRight size={14} /></button></div>
        </footer>
      )}
    </div>
  );
}
