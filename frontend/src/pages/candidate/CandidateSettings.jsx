import { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { User, Briefcase, Palette, Bell, Shield, Sun, Moon, LogOut, Trash2, Download, RotateCcw } from 'lucide-react';
import { clearProfile } from '../../features/profile/profileStore';
import '../../styles/CandidateSettings.css';

const SECTIONS = [
  ['account', 'Account', User, 'Your sign-in details'],
  ['preferences', 'Job preferences', Briefcase, 'The kind of work you want'],
  ['appearance', 'Appearance', Palette, 'How Talentrix looks'],
  ['notifications', 'Notifications', Bell, 'What you want to hear about'],
  ['privacy', 'Privacy and data', Shield, 'Manage what is saved in this browser']
];

const NOTIFICATIONS = [
  ['jobAlerts', 'Job alerts', 'New openings that match your profile'],
  ['applications', 'Application updates', 'Status changes on your applications'],
  ['interviews', 'Interview reminders', 'Upcoming interview dates and times'],
  ['messages', 'Recruiter messages', 'When a recruiter contacts you'],
  ['weekly', 'Weekly summary', 'A recap of your activity']
];

const DEFAULTS = {
  jobAlerts: true, applications: true, interviews: true, messages: true, weekly: false,
  role: '', location: '', jobType: 'Full-time', workMode: 'Hybrid', salary: ''
};

const readJSON = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') || {};
  } catch {
    return {};
  }
};

function CandidateSettings() {
  const navigate = useNavigate();
  const { theme = 'light', setTheme = () => {} } = useOutletContext() || {};
  const user = readJSON('user');
  const storageKey = `talentrix-settings:${user.id || user.email || 'guest'}`;

  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...readJSON(storageKey) }));
  const [draft, setDraft] = useState(settings);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const name = user.full_name || user.name || 'Candidate';

  const save = (next, done) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSettings(next);
      setMessage(done);
    } catch {
      setMessage('Could not save. Check your browser storage settings.');
    }
  };

  const field = (key) => ({
    value: draft[key],
    onChange: (event) => setDraft({ ...draft, [key]: event.target.value })
  });

  const savePreferences = (event) => {
    event.preventDefault();
    const { role, location, jobType, workMode, salary } = draft;
    save({ ...settings, role, location, jobType, workMode, salary }, 'Preferences saved.');
  };

  const download = () => {
    const blob = new Blob([JSON.stringify({ account: user, settings }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'talentrix-data.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    save(DEFAULTS, 'Settings reset to defaults.');
    setDraft(DEFAULTS);
  };

  const deleteData = async () => {
    try {
      await clearProfile();
      setMessage('Saved profile and resume deleted.');
    } catch {
      setMessage('Could not delete the saved data.');
    }
    setConfirming(false);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  return (
    <div className="cs-page">
      <header className="cs-hero">
        <h1>Manage your <span>settings.</span></h1>
        <p>{name}{user.email ? `, ${user.email}` : ''}</p>
        <nav className="cs-chips" aria-label="Jump to a section">
          {SECTIONS.map(([id, label, Icon]) => (
            <button
              type="button"
              key={id}
              onClick={() => document.getElementById(`cs-${id}`)?.scrollIntoView({ behavior: 'smooth' })}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </nav>
      </header>

      <div className="cs-sections">
          <section className="cs-panel" id="cs-account">
            <div className="cs-panel-head"><h2>{SECTIONS[0][1]}</h2><p>{SECTIONS[0][3]}</p></div>
                          <dl className="cs-details">
                <div><dt>Full name</dt><dd>{name}</dd></div>
                <div><dt>Email</dt><dd>{user.email || 'Not available'}</dd></div>
                <div><dt>Account type</dt><dd>Candidate</dd></div>
              </dl>
              <div className="cs-actions">
                <button type="button" className="cs-btn primary" onClick={() => navigate('/candidate/profile')}>
                  <User size={15} /> Edit profile
                </button>
                <button type="button" className="cs-btn" onClick={logout}>
                  <LogOut size={15} /> Log out
                </button>
              </div>
          </section>

          <section className="cs-panel" id="cs-preferences">
            <div className="cs-panel-head"><h2>{SECTIONS[1][1]}</h2><p>{SECTIONS[1][3]}</p></div>
            <form onSubmit={savePreferences}>
              <div className="cs-grid">
                <label>Desired role<input type="text" placeholder="Frontend developer" {...field('role')} /></label>
                <label>Preferred location<input type="text" placeholder="Kochi, Bengaluru" {...field('location')} /></label>
                <label>Job type
                  <select {...field('jobType')}>
                    {['Full-time', 'Part-time', 'Internship', 'Contract'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </label>
                <label>Work mode
                  <select {...field('workMode')}>
                    {['On-site', 'Hybrid', 'Remote'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </label>
                <label>Expected salary (LPA)<input type="number" min="0" step="0.5" {...field('salary')} /></label>
              </div>
              <div className="cs-actions">
                <button type="submit" className="cs-btn primary">Save preferences</button>
              </div>
            </form>
          </section>

          <section className="cs-panel" id="cs-appearance">
            <div className="cs-panel-head"><h2>{SECTIONS[2][1]}</h2><p>{SECTIONS[2][3]}</p></div>
            <div className="cs-themes">
              {[['light', 'Light', Sun], ['dark', 'Dark', Moon]].map(([value, label, Icon]) => (
                <button
                  type="button"
                  key={value}
                  className={`cs-theme ${theme === value ? 'active' : ''}`}
                  aria-pressed={theme === value}
                  onClick={() => setTheme(value)}
                >
                  <span className={`cs-preview ${value}`}><i /><i /><i /></span>
                  <span><Icon size={15} /> {label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="cs-panel" id="cs-notifications">
            <div className="cs-panel-head"><h2>{SECTIONS[3][1]}</h2><p>{SECTIONS[3][3]}</p></div>
            {NOTIFICATIONS.map(([key, label, hint]) => (
            <label className="cs-row" key={key}>
              <span>{label}<small>{hint}</small></span>
              <input
                type="checkbox"
                role="switch"
                checked={settings[key]}
                onChange={() => save({ ...settings, [key]: !settings[key] }, `${label} ${settings[key] ? 'turned off' : 'turned on'}.`)}
              />
            </label>
          ))}
          </section>

          <section className="cs-panel" id="cs-privacy">
            <div className="cs-panel-head"><h2>{SECTIONS[4][1]}</h2><p>{SECTIONS[4][3]}</p></div>
                          <div className="cs-row">
                <span>Download your data<small>Account details and settings as a JSON file</small></span>
                <button type="button" className="cs-btn" onClick={download}><Download size={15} /> Download</button>
              </div>
              <div className="cs-row">
                <span>Reset settings<small>Restore job preferences and notifications to defaults</small></span>
                <button type="button" className="cs-btn" onClick={reset}><RotateCcw size={15} /> Reset</button>
              </div>
              <div className="cs-row">
                <span>
                  Delete saved data
                  <small>{confirming ? 'This cannot be undone.' : 'Removes your profile and resume from this browser'}</small>
                </span>
                {confirming ? (
                  <div className="cs-inline">
                    <button type="button" className="cs-btn" onClick={() => setConfirming(false)}>Cancel</button>
                    <button type="button" className="cs-btn danger" onClick={deleteData}>Yes, delete</button>
                  </div>
                ) : (
                  <button type="button" className="cs-btn danger" onClick={() => setConfirming(true)}>
                    <Trash2 size={15} /> Delete
                  </button>
                )}
              </div>
          </section>
      </div>

      <p className={`cs-toast ${message ? 'show' : ''}`} role="status">{message}</p>
    </div>
  );
}

export default CandidateSettings;
