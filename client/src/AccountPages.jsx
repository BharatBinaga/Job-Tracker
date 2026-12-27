import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Compass,
  LogOut,
  MapPin,
  UserRound,
} from 'lucide-react';
import CompanyLogo from './CompanyLogo.jsx';

const formatDate = (date) => new Date(date).toLocaleDateString('en', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

function AccountHeader({ children, onBack }) {
  return (
    <header className="account-header">
      <a className="brand" href="#opportunities" aria-label="Northstar home">
        <span className="brand-mark"><Compass size={21} strokeWidth={2.2} /></span>
        <span>northstar<span className="brand-period">.</span></span>
      </a>
      <button className="account-back" onClick={onBack}><ArrowLeft size={15} /> Back to opportunities</button>
      {children}
    </header>
  );
}

function AccountPages({ page, session, onBack, onAuthenticated, onLogout }) {
  if (page === 'profile' && !session) {
    return <LoginPage onBack={onBack} onAuthenticated={onAuthenticated} />;
  }
  if (page === 'profile') {
    return <ProfilePage session={session} onBack={onBack} onLogout={onLogout} />;
  }
  return <LoginPage onBack={onBack} onAuthenticated={onAuthenticated} />;
}

function LoginPage({ onBack, onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'We couldn’t sign you in. Please try again.');
      onAuthenticated(result);
    } catch (requestError) {
      setError(requestError.message || 'The account service is unavailable. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  return (
    <div className="account-shell">
      <AccountHeader onBack={onBack} />
      <main className="account-main">
        <section className="account-story">
          <div className="eyebrow"><span className="eyebrow-line" /> A place to find your way</div>
          <h1>Your next chapter,<br /><span>all in one place.</span></h1>
          <p>Keep the good things close. Sign in to see every opportunity you’ve applied for and where your journey is headed.</p>
          <div className="account-story-note"><span className="story-note-icon"><Compass size={17} /></span><span>Good work starts with knowing where you’ve been.</span></div>
          <span className="account-story-number">NORTHSTAR / CANDIDATE SPACE</span>
        </section>

        <section className="account-form-card" aria-labelledby="account-title">
          <div className="account-card-icon"><UserRound size={19} /></div>
          <div className="eyebrow account-form-kicker"><span className="eyebrow-line" /> CANDIDATE ACCOUNT</div>
          <h2 id="account-title">{mode === 'login' ? 'Welcome back.' : 'A good place to begin.'}</h2>
          <p className="account-form-intro">{mode === 'login' ? 'Sign in to pick up where you left off.' : 'Create an account to keep your applications together.'}</p>
          <form className="account-form" onSubmit={submit}>
            {mode === 'register' && (
              <label>Full name
                <input name="name" value={form.name} onChange={update} autoComplete="name" required maxLength={100} />
              </label>
            )}
            <label>Email address
              <input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required maxLength={254} />
            </label>
            <label>Password
              <input name="password" type="password" value={form.password} onChange={update} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={8} maxLength={72} />
            </label>
            {mode === 'register' && <p className="password-hint">Use at least 8 characters.</p>}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-green account-submit" type="submit" disabled={submitting}>
              {submitting ? 'One moment…' : mode === 'login' ? 'Sign in' : 'Create my account'} <ArrowRight size={16} />
            </button>
          </form>
          <p className="account-switch">
            {mode === 'login' ? 'New to Northstar?' : 'Already have an account?'}
            <button onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
          <p className="account-match-note">Applied before creating an account? Register with the same email to see those applications here.</p>
        </section>
      </main>
      <footer className="account-footer"><span>FIND YOUR WAY TO GOOD WORK.</span><span>✳</span><button onClick={onBack}>Return to the job board <ArrowUpRight size={13} /></button></footer>
    </div>
  );
}

function ProfilePage({ session, onBack, onLogout }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const loadApplications = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/applicants/me', {
          headers: { Authorization: `Bearer ${session.token}` },
          signal: controller.signal,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'We couldn’t load your applications.');
        setApplications(result.applications);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(requestError.message || 'Please try again in a moment.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadApplications();
    return () => controller.abort();
  }, [session.token]);

  return (
    <div className="account-shell profile-shell">
      <AccountHeader onBack={onBack}>
        <button className="account-signout" onClick={onLogout}><LogOut size={14} /> Sign out</button>
      </AccountHeader>
      <main className="profile-main">
        <section className="profile-welcome">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR NORTHSTAR SPACE</div>
          <div className="profile-heading-row">
            <div>
              <h1>Good to see you,<br /><span>{session.user.name.split(' ')[0]}.</span></h1>
              <p>Your applications, gathered in one place. Keep an eye on the opportunities that could be your next chapter.</p>
            </div>
            <div className="profile-avatar" aria-hidden="true">{session.user.name.trim().charAt(0).toUpperCase()}</div>
          </div>
          <div className="profile-email"><UserRound size={14} /> {session.user.email}</div>
        </section>

        <section className="applications-section">
          <div className="applications-heading">
            <div>
              <div className="eyebrow account-form-kicker"><span className="eyebrow-line" /> YOUR JOURNEY</div>
              <h2>Applied <span>roles</span></h2>
            </div>
            <span className="application-count">{applications.length} {applications.length === 1 ? 'application' : 'applications'}</span>
          </div>
          {loading ? (
            <div className="applications-state">Gathering your applications…</div>
          ) : error ? (
            <div className="applications-state applications-error" role="alert">{error}</div>
          ) : applications.length === 0 ? (
            <div className="applications-empty">
              <div className="state-icon"><BriefcaseBusiness size={19} /></div>
              <h3>Your next opportunity is out there.</h3>
              <p>You haven’t applied to a role yet. Explore the job board and take a look around.</p>
              <button className="button button-dark" onClick={onBack}>Explore open roles <ArrowRight size={15} /></button>
            </div>
          ) : (
            <div className="application-list">
              {applications.map((application) => (
                <article className="application-card" key={application._id}>
                  <CompanyLogo company={application.job?.company || 'Role'} />
                  <div className="application-job">
                    <div className="application-company">{application.job?.company || 'Position no longer available'} <span className="verified"><Check size={10} /></span></div>
                    <h3>{application.job?.title || 'Job listing unavailable'}</h3>
                    <div className="job-meta">
                      {application.job?.location && <span><MapPin size={13} />{application.job.location}</span>}
                      {application.job?.workType && <span><BriefcaseBusiness size={13} />{application.job.workType}</span>}
                    </div>
                  </div>
                  <div className="application-side">
                    <span className="application-status">{application.status}</span>
                    <span className="application-date">Applied {formatDate(application.createdAt)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <button className="profile-back-link" onClick={onBack}><ArrowLeft size={14} /> Back to all opportunities</button>
      </main>
      <footer className="account-footer"><span>FIND YOUR WAY TO GOOD WORK.</span><span>✳</span><button onClick={onBack}>Return to the job board <ArrowUpRight size={13} /></button></footer>
    </div>
  );
}

export default AccountPages;
