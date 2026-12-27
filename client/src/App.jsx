import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronDown,
  Clock3,
  Compass,
  MapPin,
  Menu,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import AccountPages from './AccountPages.jsx';
import CompanyLogo from './CompanyLogo.jsx';

const categories = [
  { name: 'All roles' },
  { name: 'Design' },
  { name: 'Engineering' },
  { name: 'Marketing' },
  { name: 'Product' },
  { name: 'Operations' },
];

const formatDate = (date) => {
  const days = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86400000));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric' });
};

const getPageFromHash = () => {
  const hash = window.location.hash.slice(1);
  return hash === 'login' || hash === 'profile' || hash === 'companies' ? hash : 'home';
};

const getStoredSession = () => {
  try {
    return JSON.parse(localStorage.getItem('northstar-session') || 'null');
  } catch {
    return null;
  }
};

function App() {
  const [page, setPage] = useState(getPageFromHash);
  const [session, setSession] = useState(getStoredSession);
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [companyExact, setCompanyExact] = useState(false);
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('All roles');
  const [workType, setWorkType] = useState('Any arrangement');
  const [sort, setSort] = useState('Newest first');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [modal, setModal] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updatePage = () => setPage(getPageFromHash());
    window.addEventListener('hashchange', updatePage);
    return () => window.removeEventListener('hashchange', updatePage);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const loadJobs = async () => {
      setLoading(true);
      setError('');
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (companyFilter.trim()) params.set(companyExact ? 'companyExact' : 'company', companyFilter.trim());
      if (location.trim()) params.set('location', location.trim());
      if (category !== 'All roles') params.set('category', category);
      if (workType !== 'Any arrangement') params.set('workType', workType);
      params.set('sort', sort === 'Oldest first' ? 'oldest' : 'newest');

      try {
        const response = await fetch(`/api/jobs?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error('We couldn’t load the jobs just now. Please try again.');
        const data = await response.json();
        setJobs(data.jobs);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'The job board is unavailable. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadJobs();
    return () => controller.abort();
  }, [query, companyFilter, companyExact, location, category, workType, sort, refreshKey]);

  const featuredJob = useMemo(() => jobs.find((job) => job.featured), [jobs]);
  const visibleJobs = useMemo(
    () => jobs.filter((job) => job._id !== featuredJob?._id),
    [jobs, featuredJob],
  );

  const openJob = (job) => {
    setSelectedJob(job);
    setModal('job');
  };

  const closeModal = () => {
    setModal(null);
    setSelectedJob(null);
  };

  const handlePosted = (job) => {
    setJobs((current) => [job, ...current]);
    setCategory('All roles');
    setQuery('');
    setCompanyFilter('');
    setCompanyExact(false);
    setLocation('');
    setWorkType('Any arrangement');
    setSort('Newest first');
    closeModal();
  };

  const handleAuthenticated = (nextSession) => {
    localStorage.setItem('northstar-session', JSON.stringify(nextSession));
    setSession(nextSession);
    window.location.hash = 'profile';
  };

  const handleLogout = () => {
    localStorage.removeItem('northstar-session');
    setSession(null);
    window.location.hash = 'opportunities';
  };

  const backToJobs = () => {
    window.location.hash = 'opportunities';
    setPage('home');
  };

  const openCompanyJobs = (company) => {
    setQuery('');
    setCompanyFilter(company);
    setCompanyExact(true);
    setLocation('');
    setCategory('All roles');
    setWorkType('Any arrangement');
    setSort('Newest first');
    window.location.hash = 'opportunities';
    setPage('home');
  };

  if (page === 'login' || page === 'profile') {
    return (
      <AccountPages
        page={page}
        session={session}
        onBack={backToJobs}
        onAuthenticated={handleAuthenticated}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Northstar home">
          <span className="brand-mark"><Compass size={21} strokeWidth={2.2} /></span>
          <span>northstar<span className="brand-period">.</span></span>
        </a>
        <nav className={`top-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <a className={`nav-link ${page === 'home' ? 'active' : ''}`} href="#opportunities" onClick={() => setMobileMenuOpen(false)}>Find a job</a>
          <a className={`nav-link ${page === 'companies' ? 'active' : ''}`} href="#companies" onClick={() => setMobileMenuOpen(false)}>Browse companies</a>
          <a className="nav-link" href="#about" onClick={() => setMobileMenuOpen(false)}>Our approach</a>
          <a className="nav-link" href="#newsletter" onClick={() => setMobileMenuOpen(false)}>For candidates</a>
          <a className="nav-link account-nav-link" href={session ? '#profile' : '#login'} onClick={() => setMobileMenuOpen(false)}>
            {session ? 'My profile' : 'Sign in'}
          </a>
          <button className="mobile-post" onClick={() => { setModal('post'); setMobileMenuOpen(false); }}>Post a role <ArrowUpRight size={15} /></button>
        </nav>
        <button className="button button-dark top-cta" onClick={() => setModal('post')}>
          Post a role <ArrowUpRight size={15} />
        </button>
        <button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setMobileMenuOpen((open) => !open)}>
          {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      <main>
        {page === 'companies' ? <CompanyBrowse onSelectCompany={openCompanyJobs} /> : (
          <>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> A more considered way to work</div>
            <h1>Find work that<br />moves <span>you.</span></h1>
            <p className="hero-description">Good work should feel like a good fit. Discover thoughtful opportunities from teams building what’s next.</p>
            <a className="hero-link" href="#opportunities">Explore open roles <ArrowDownRight size={17} /></a>
          </div>
          <div className="hero-art" aria-label="Illustration of a sunrise over a green landscape">
            <span className="art-orbit orbit-one" />
            <span className="art-orbit orbit-two" />
            <span className="sun" />
            <span className="art-star star-one">✳</span>
            <span className="art-star star-two">✳</span>
            <span className="hill hill-back" />
            <span className="hill hill-front" />
            <div className="art-note"><span className="note-dot" /> A good place to begin <ArrowUpRight size={14} /></div>
            <span className="art-index">FIG. 01 — THE NEXT CHAPTER</span>
          </div>
          <div className="hero-footnote"><span>01</span> Curated opportunities, considered people.</div>
        </section>

        <section className="search-panel" aria-label="Search job openings">
          <label className="search-field">
            <Search size={19} />
            <span className="field-content">
              <span className="field-label">Job title or keyword</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="e.g. Product designer" />
            </span>
          </label>
          <span className="search-divider" />
          <label className="search-field company-search-field">
            <Building2 size={18} />
            <span className="field-content">
              <span className="field-label">Company</span>
              <input value={companyFilter} onChange={(event) => { setCompanyFilter(event.target.value); setCompanyExact(false); }} placeholder="Any company" />
            </span>
          </label>
          <span className="search-divider" />
          <label className="search-field location-field">
            <MapPin size={19} />
            <span className="field-content">
              <span className="field-label">Where?</span>
              <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City, country, or remote" />
            </span>
          </label>
          <button className="button button-green search-button" onClick={() => document.getElementById('opportunities')?.scrollIntoView({ behavior: 'smooth' })}>
            Find your next role <ArrowRight size={17} />
          </button>
        </section>

        <section className="opportunities section-wrap" id="opportunities">
          <aside className="sidebar">
            <div className="sidebar-heading"><span>Explore by field</span><ArrowDown size={15} /></div>
            <div className="category-list">
              {categories.map((item) => (
                <button className={`category-button ${category === item.name ? 'selected' : ''}`} key={item.name} onClick={() => setCategory(item.name)}>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
            <div className="sidebar-note">
              <Sparkles size={17} />
              <p>Not sure where to start? The right opportunity often finds you when you stay curious.</p>
              <a href="#about">A note from us <ArrowRight size={14} /></a>
            </div>
          </aside>

          <div className="job-content">
            <div className="section-heading">
              <div>
                <div className="eyebrow small-eyebrow"><span className="eyebrow-line" /> The good work list</div>
                <h2>Open <span>opportunities</span></h2>
              </div>
              <div className="result-count">{loading ? 'Finding roles…' : `${jobs.length} ${jobs.length === 1 ? 'role' : 'roles'} to explore`}</div>
            </div>

            <div className="filter-row">
              <label className="filter-select"><SlidersHorizontal size={15} /><span className="sr-only">Work arrangement</span>
                <select value={workType} onChange={(event) => setWorkType(event.target.value)}>
                  <option>Any arrangement</option><option>Remote</option><option>Hybrid</option><option>On-site</option>
                </select><ChevronDown size={14} />
              </label>
              <label className="filter-select sort-select"><span className="sort-label">Sort:</span>
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option>Newest first</option><option>Oldest first</option>
                </select><ChevronDown size={14} />
              </label>
              {(query || companyFilter || location || category !== 'All roles' || workType !== 'Any arrangement') && (
                <button className="clear-filters" onClick={() => { setQuery(''); setCompanyFilter(''); setCompanyExact(false); setLocation(''); setCategory('All roles'); setWorkType('Any arrangement'); }}>Clear filters <X size={13} /></button>
              )}
            </div>

            {error ? (
              <div className="state-card error-state">
                <div className="state-icon"><Building2 size={20} /></div>
                <h3>We hit a small pause.</h3>
                <p>{error} Make sure the API and MongoDB are running, then refresh.</p>
                <button className="button button-dark" onClick={() => setRefreshKey((current) => current + 1)}>Try again <ArrowRight size={15} /></button>
              </div>
            ) : loading ? (
              <div className="loading-list" aria-label="Loading jobs">
                {[1, 2, 3].map((item) => <div className="skeleton-card" key={item}><span /><div><i /><i /><i /></div></div>)}
              </div>
            ) : jobs.length === 0 ? (
              <div className="state-card">
                <div className="state-icon"><Search size={20} /></div>
                <h3>No roles found this time.</h3>
                <p>Try a different search or clear your filters. The right fit might be just around the corner.</p>
                <button className="button button-dark" onClick={() => { setQuery(''); setCompanyFilter(''); setCompanyExact(false); setLocation(''); setCategory('All roles'); setWorkType('Any arrangement'); }}>Clear your search <ArrowRight size={15} /></button>
              </div>
            ) : (
              <>
                {featuredJob && (
                  <article className="featured-card">
                    <div className="featured-topline"><span><Sparkles size={13} /> A little extra special</span><span>{formatDate(featuredJob.createdAt)}</span></div>
                    <button className="job-card-main" onClick={() => openJob(featuredJob)}>
                      <CompanyLogo company={featuredJob.company} />
                      <div className="job-summary">
                        <div className="company-line">{featuredJob.company}<span className="verified"><Check size={10} /></span><span className="job-category">{featuredJob.category}</span></div>
                        <h3>{featuredJob.title}</h3>
                        <div className="job-meta"><span><MapPin size={14} />{featuredJob.location}</span><span><BriefcaseBusiness size={14} />{featuredJob.workType}</span><span><Clock3 size={14} />{featuredJob.employmentType}</span></div>
                      </div>
                      <span className="card-arrow"><ArrowUpRight size={18} /></span>
                    </button>
                    <div className="featured-bottom"><span>{featuredJob.salary || 'Compensation shared during interview'}</span><span className="featured-tag">Featured role</span></div>
                  </article>
                )}
                <div className="job-list">
                  {visibleJobs.map((job) => (
                    <article className="job-card" key={job._id}>
                      <button className="job-card-main" onClick={() => openJob(job)}>
                        <CompanyLogo company={job.company} />
                        <div className="job-summary">
                          <div className="company-line">{job.company}<span className="verified"><Check size={10} /></span><span className="job-category">{job.category}</span></div>
                          <h3>{job.title}</h3>
                          <div className="job-meta"><span><MapPin size={14} />{job.location}</span><span><BriefcaseBusiness size={14} />{job.workType}</span><span><Clock3 size={14} />{job.employmentType}</span></div>
                        </div>
                        <div className="job-card-side"><span className="posted-date">{formatDate(job.createdAt)}</span><span className="card-arrow"><ArrowUpRight size={18} /></span></div>
                      </button>
                      <div className="job-card-bottom"><span>{job.salary || 'Compensation shared during interview'}</span><button onClick={() => openJob(job)}>View role <ArrowRight size={13} /></button></div>
                    </article>
                  ))}
                </div>
              </>
            )}
            <div className="list-end"><span /> YOU’RE ALL CAUGHT UP <span /></div>
          </div>
        </section>

        <section className="manifesto" id="about">
          <div className="manifesto-index">A DIFFERENT KIND OF JOB BOARD <span>— EST. 2024</span></div>
          <div className="manifesto-content">
            <p>Work is a big part of life.<br /><span>It should give something back.</span></p>
            <a href="#opportunities">Find your place <ArrowUpRight size={16} /></a>
          </div>
          <div className="manifesto-sun">✳</div>
        </section>

        <section className="newsletter" id="newsletter">
          <div><div className="eyebrow small-eyebrow"><span className="eyebrow-line" /> A little good news</div><h2>Let the right role<br />find <span>you.</span></h2></div>
          <div className="newsletter-copy"><p>Thoughtful opportunities, delivered occasionally. No noise, just a note when something worth your time comes along.</p><a href="#opportunities">Browse open roles <ArrowRight size={15} /></a></div>
        </section>
          </>
        )}
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark"><Compass size={19} /></span><span>northstar<span className="brand-period">.</span></span></a>
        <p>Find your way to good work.</p>
        <span className="footer-credit">MADE FOR THE NEXT CHAPTER <span>✳</span> © 2025 NORTHSTAR</span>
      </footer>

      {modal === 'job' && selectedJob && <JobModal job={selectedJob} session={session} onClose={closeModal} />}
      {modal === 'post' && <PostJobModal onClose={closeModal} onPosted={handlePosted} />}
    </div>
  );
}

function CompanyBrowse({ onSelectCompany }) {
  const [companies, setCompanies] = useState([]);
  const [companyQuery, setCompanyQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const loadCompanies = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/companies', { signal: controller.signal });
        if (!response.ok) throw new Error('We couldn’t load the company directory. Please try again.');
        const data = await response.json();
        setCompanies(data.companies);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'The company directory is unavailable. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    loadCompanies();
    return () => controller.abort();
  }, [refreshKey]);

  const visibleCompanies = companies.filter((company) => company.name.toLowerCase().includes(companyQuery.trim().toLowerCase()));

  return (
    <section className="company-directory section-wrap" id="companies">
      <div className="section-heading">
        <div>
          <div className="eyebrow small-eyebrow"><span className="eyebrow-line" /> GOOD PEOPLE, GOOD PLACES</div>
          <h2>Browse <span>companies</span></h2>
        </div>
        <div className="result-count">{loading ? 'Finding teams…' : `${companies.length} ${companies.length === 1 ? 'company' : 'companies'} to explore`}</div>
      </div>
      <label className="company-directory-search">
        <Search size={17} />
        <span className="sr-only">Search companies</span>
        <input value={companyQuery} onChange={(event) => setCompanyQuery(event.target.value)} placeholder="Search company names" />
      </label>
      {error ? (
        <div className="state-card error-state">
          <div className="state-icon"><Building2 size={20} /></div>
          <h3>We hit a small pause.</h3>
          <p>{error} Make sure the API and MongoDB are running, then refresh.</p>
          <button className="button button-dark" onClick={() => setRefreshKey((current) => current + 1)}>Try again <ArrowRight size={15} /></button>
        </div>
      ) : loading ? (
        <div className="loading-list" aria-label="Loading companies">
          {[1, 2, 3].map((item) => <div className="skeleton-card" key={item}><span /><div><i /><i /></div></div>)}
        </div>
      ) : visibleCompanies.length === 0 ? (
        <div className="state-card">
          <div className="state-icon"><Search size={20} /></div>
          <h3>No companies found.</h3>
          <p>Try another company name to find a team with open roles.</p>
        </div>
      ) : (
        <div className="company-grid">
          {visibleCompanies.map((company) => (
            <button className="company-tile" key={company.name} onClick={() => onSelectCompany(company.name)}>
              <CompanyLogo company={company.name} />
              <span className="company-tile-copy">
                <strong>{company.name}</strong>
                <span>{company.jobCount} {company.jobCount === 1 ? 'open role' : 'open roles'}</span>
              </span>
              <ArrowUpRight className="company-tile-arrow" size={17} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function JobModal({ job, session, onClose }) {
  const [form, setForm] = useState({
    fullName: session?.user.name || '',
    email: session?.user.email || '',
    phone: '',
    resumeUrl: '',
    coverLetter: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submitApplication = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch(`/api/jobs/${job._id}/applicants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'We couldn’t submit your application. Please try again.');
      setSubmitted(true);
    } catch (submitError) {
      setError(submitError.message || 'The application service is unavailable. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal-card job-modal" role="dialog" aria-modal="true" aria-labelledby="job-modal-title">
        <button className="modal-close" aria-label="Close job details" onClick={onClose}><X size={19} /></button>
        {submitted ? (
          <div className="application-success" role="status">
            <div className="state-icon"><Check size={20} /></div>
            <div className="modal-kicker"><span className="eyebrow-line" /> APPLICATION RECEIVED</div>
            <h2 id="job-modal-title">A good next step.</h2>
            <p>Your application for <strong>{job.title}</strong> at {job.company} has been saved. The team will be in touch if it’s a fit.</p>
            <button className="button button-dark" onClick={onClose}>Back to opportunities <ArrowRight size={15} /></button>
          </div>
        ) : (
          <>
            <div className="modal-kicker"><span className="eyebrow-line" /> THE DETAILS</div>
            <div className="modal-company"><CompanyLogo company={job.company} /><span>{job.company}<span className="verified"><Check size={10} /></span></span></div>
            <h2 id="job-modal-title">{job.title}</h2>
            <div className="job-meta modal-meta"><span><MapPin size={14} />{job.location}</span><span><BriefcaseBusiness size={14} />{job.workType}</span><span><Clock3 size={14} />{job.employmentType}</span></div>
            {job.salary && <p className="modal-salary">{job.salary}</p>}
            <div className="modal-description">{job.description ? job.description.split('\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>) : <p>A thoughtful team is looking for someone who cares about doing good work.</p>}</div>
            <form className="post-form application-form" onSubmit={submitApplication}>
              <div className="modal-kicker"><span className="eyebrow-line" /> SEND YOUR APPLICATION</div>
              <div className="form-grid">
                <label>Full name<input name="fullName" value={form.fullName} onChange={update} autoComplete="name" required maxLength={100} /></label>
                <label>Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required maxLength={254} /></label>
                <label>Phone <span className="optional">(optional)</span><input name="phone" type="tel" value={form.phone} onChange={update} autoComplete="tel" maxLength={30} /></label>
                <label>Resume link <span className="optional">(optional)</span><input name="resumeUrl" type="url" value={form.resumeUrl} onChange={update} placeholder="https://…" maxLength={500} /></label>
              </div>
              <label className="description-label">A note for the team <span className="optional">(optional)</span><textarea name="coverLetter" value={form.coverLetter} onChange={update} rows={3} maxLength={3000} /></label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-green modal-apply" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send application'} <ArrowUpRight size={16} /></button>
            </form>
            <p className="modal-footnote">Your details will be shared with the hiring team for this role.</p>
          </>
        )}
      </section>
    </div>
  );
}

function PostJobModal({ onClose, onPosted }) {
  const [form, setForm] = useState({ title: '', company: '', location: '', category: 'Design', workType: 'Remote', employmentType: 'Full-time', salary: '', applyUrl: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'We couldn’t publish your role. Please try again.');
      onPosted(result.job);
    } catch (submitError) {
      setError(submitError.message || 'The job board is unavailable. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) onClose(); }}>
      <section className="modal-card post-modal" role="dialog" aria-modal="true" aria-labelledby="post-modal-title">
        <button className="modal-close" aria-label="Close form" onClick={onClose}><X size={19} /></button>
        <div className="modal-kicker"><span className="eyebrow-line" /> FOR GOOD TEAMS</div>
        <h2 id="post-modal-title">Make room for<br /><span>someone good.</span></h2>
        <p className="post-intro">Tell us a little about the role you’re creating.</p>
        <form className="post-form" onSubmit={submit}>
          <div className="form-grid">
            <label>Job title<input name="title" value={form.title} onChange={update} placeholder="e.g. Product Designer" required maxLength={100} /></label>
            <label>Company<input name="company" value={form.company} onChange={update} placeholder="Your company" required maxLength={100} /></label>
            <label>Location<input name="location" value={form.location} onChange={update} placeholder="City, country, or remote" required maxLength={100} /></label>
            <label>Field<select name="category" value={form.category} onChange={update}>{categories.slice(1).map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
            <label>Work arrangement<select name="workType" value={form.workType} onChange={update}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
            <label>Employment type<select name="employmentType" value={form.employmentType} onChange={update}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></label>
            <label>Salary <span className="optional">(optional)</span><input name="salary" value={form.salary} onChange={update} placeholder="$90k – $120k / year" maxLength={80} /></label>
            <label>Application link<input name="applyUrl" type="url" value={form.applyUrl} onChange={update} placeholder="https://…" required maxLength={500} /></label>
          </div>
          <label className="description-label">A little about the role<textarea name="description" value={form.description} onChange={update} placeholder="What makes this a good place to work?" rows={4} maxLength={3000} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-green submit-button" type="submit" disabled={submitting}>{submitting ? 'Publishing…' : 'Publish this role'} <ArrowRight size={16} /></button>
        </form>
      </section>
    </div>
  );
}

export default App;
