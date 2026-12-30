import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  ChevronDown,
  ClipboardList,
  FileUser,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  Save,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';

import '../styles/Interviewer.css';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { interviewerApi } from '../pages/interviewer/interviewerApi.js';

const PAGE_TITLES = {
  '/interviewer-dashboard': 'Interviewer Dashboard',
  '/interviewer/candidates': 'Candidate Profiles & Resumes',
  '/interviewer/stages': 'Interview Stages',
};

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}') || {};
  } catch {
    return {};
  }
}

export default function InterviewerLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    window.matchMedia('(max-width: 760px)').matches
  );
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const stored = readStoredUser();
  const [profile, setProfile] = useState({
    full_name: stored.full_name || 'Interviewer',
    email: stored.email || '',
    phone: stored.phone || '',
    expertise: stored.expertise || '',
    experience: stored.experience || '',
    department: stored.department || '',
    location: stored.location || '',
  });
  const [profileForm, setProfileForm] = useState(profile);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [profileSaving, setProfileSaving] = useState(false);

  const closeTimer = useRef(null);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const onChange = () => setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const [profData, notifications] = await Promise.all([
          interviewerApi('/interviewer/profile'),
          interviewerApi('/interviewer/notifications'),
        ]);
        if (!active) return;
        const mapped = {
          full_name: profData.full_name || 'Interviewer',
          email: profData.email || '',
          phone: profData.phone || '',
          expertise: profData.expertise || '',
          experience: profData.experience || '',
          department: profData.department || '',
          location: profData.location || '',
        };
        setProfile(mapped);
        setProfileForm(mapped);
        if (Array.isArray(notifications)) {
          setUnreadCount(notifications.filter((item) => !item.is_read).length);
        }
      } catch {
        // Individual pages handle/surface API errors as needed.
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    const onOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        setProfileModalOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const cancelSidebarClose = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const openSidebar = useCallback(() => {
    cancelSidebarClose();
    setSidebarOpen(true);
  }, [cancelSidebarClose]);

  const closeSidebarSoon = useCallback(() => {
    cancelSidebarClose();
    closeTimer.current = window.setTimeout(() => {
      setSidebarOpen(false);
      closeTimer.current = null;
    }, 180);
  }, [cancelSidebarClose]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    setProfileSaving(true);
    setProfileMessage({ type: '', text: '' });
    try {
      const updated = await interviewerApi('/interviewer/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: profileForm.full_name.trim(),
          email: profileForm.email.trim(),
          phone: profileForm.phone.trim(),
          expertise: profileForm.expertise.trim() || null,
          experience: profileForm.experience.trim() || null,
          department: profileForm.department.trim() || null,
          location: profileForm.location.trim() || null,
        }),
      });
      setProfile(updated);
      setProfileForm({
        full_name: updated.full_name || '',
        email: updated.email || '',
        phone: updated.phone || '',
        expertise: updated.expertise || '',
        experience: updated.experience || '',
        department: updated.department || '',
        location: updated.location || '',
      });
      const existing = readStoredUser();
      localStorage.setItem('user', JSON.stringify({ ...existing, ...updated }));
      setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (error) {
      setProfileMessage({ type: 'error', text: error.message });
    } finally {
      setProfileSaving(false);
    }
  };

  const navigation = [
    {
      name: 'Dashboard',
      path: '/interviewer-dashboard',
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: 'Candidate Profiles & Resumes',
      path: '/interviewer/candidates',
      icon: FileUser,
    },
    {
      name: 'Interview Stages',
      path: '/interviewer/stages',
      icon: ClipboardList,
    },
  ];

  const pageTitle = PAGE_TITLES[location.pathname] || 'Interviewer Workspace';
  const initials = (profile.full_name || 'IN')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <div className="iv-app">
      {isMobile && sidebarOpen && (
        <div
          className="iv-mobile-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`iv-sidebar ${sidebarOpen ? 'iv-sidebar-open' : ''}`}
        onMouseEnter={() => !isMobile && openSidebar()}
        onMouseLeave={() => !isMobile && closeSidebarSoon()}
      >
        <div className="iv-brand">
          <div className="iv-brand-icon" aria-hidden="true">
            <Sparkles size={20} />
          </div>
          <span className="iv-brand-name">TALENTRIX</span>
        </div>

        <nav className="iv-navigation" aria-label="Interviewer Navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => isMobile && setSidebarOpen(false)}
                className={({ isActive }) =>
                  `iv-nav-link ${isActive ? 'iv-nav-link-active' : ''}`
                }
                title={item.name}
              >
                <Icon size={19} className="iv-nav-icon" />
                <span className="iv-nav-label">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="iv-sidebar-footer">
          <button
            type="button"
            className="iv-nav-link iv-logout-link"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={19} className="iv-nav-icon" />
            <span className="iv-nav-label">Logout</span>
          </button>
        </div>
      </aside>

      <div className="iv-workspace">
        <header className="iv-topbar">
          <div className="iv-topbar-left">
            {isMobile && (
              <button
                type="button"
                className="iv-icon-btn"
                onClick={() => setSidebarOpen((open) => !open)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={19} />
              </button>
            )}
            <div>
              <span className="iv-topbar-eyebrow">INTERVIEWER PORTAL</span>
              <strong className="iv-topbar-title">{pageTitle}</strong>
            </div>
          </div>

          <div className="iv-topbar-right">
            <button
              type="button"
              className="iv-icon-btn iv-bell-btn"
              onClick={() => navigate('/interviewer-dashboard#notifications')}
              aria-label="View notifications"
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="iv-bell-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </button>

            <ThemeToggle />

            <div className="iv-profile-menu" ref={profileMenuRef}>
              <button
                type="button"
                className="iv-profile-trigger"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
              >
                <span className="iv-avatar">{initials || 'IN'}</span>
                <span className="iv-profile-meta">
                  <strong>{profile.full_name}</strong>
                  <small>{profile.department || 'Interviewer'}</small>
                </span>
                <ChevronDown size={15} />
              </button>

              {profileOpen && (
                <div className="iv-profile-dropdown">
                  <div className="iv-dropdown-header">
                    <strong>{profile.full_name}</strong>
                    <span>{profile.email}</span>
                  </div>
                  <button
                    type="button"
                    className="iv-dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      setProfileMessage({ type: '', text: '' });
                      setProfileModalOpen(true);
                    }}
                  >
                    <UserRound size={15} />
                    My Interviewer Profile
                  </button>
                  <button
                    type="button"
                    className="iv-dropdown-item iv-dropdown-danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="iv-main">
          <Outlet context={{ profile, unreadCount, setUnreadCount }} />
        </main>
      </div>

      {profileModalOpen && (
        <div
          className="iv-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setProfileModalOpen(false);
          }}
        >
          <section className="iv-modal" role="dialog" aria-modal="true" aria-label="Edit Interviewer Profile">
            <header className="iv-modal-header">
              <div>
                <span className="iv-topbar-eyebrow">PROFILE SETTINGS</span>
                <h2>Interviewer Profile</h2>
              </div>
              <button
                type="button"
                className="iv-icon-btn"
                onClick={() => setProfileModalOpen(false)}
                aria-label="Close profile dialog"
              >
                <X size={18} />
              </button>
            </header>

            <form className="iv-profile-form" onSubmit={handleProfileSave}>
              <div className="iv-form-grid">
                <label className="iv-field">
                  <span>Full Name</span>
                  <div className="iv-input-wrap">
                    <UserRound size={15} />
                    <input
                      type="text"
                      value={profileForm.full_name}
                      onChange={(e) => setProfileForm((p) => ({ ...p, full_name: e.target.value }))}
                      required
                    />
                  </div>
                </label>

                <label className="iv-field">
                  <span>Email Address</span>
                  <div className="iv-input-wrap">
                    <Mail size={15} />
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                      required
                    />
                  </div>
                </label>

                <label className="iv-field">
                  <span>Phone Number</span>
                  <div className="iv-input-wrap">
                    <Phone size={15} />
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      minLength={7}
                      required
                    />
                  </div>
                </label>

                <label className="iv-field">
                  <span>Department</span>
                  <div className="iv-input-wrap">
                    <Briefcase size={15} />
                    <input
                      type="text"
                      placeholder="e.g. Engineering"
                      value={profileForm.department}
                      onChange={(e) => setProfileForm((p) => ({ ...p, department: e.target.value }))}
                    />
                  </div>
                </label>

                <label className="iv-field">
                  <span>Experience</span>
                  <div className="iv-input-wrap">
                    <Briefcase size={15} />
                    <input
                      type="text"
                      placeholder="e.g. 6 years"
                      value={profileForm.experience}
                      onChange={(e) => setProfileForm((p) => ({ ...p, experience: e.target.value }))}
                    />
                  </div>
                </label>

                <label className="iv-field">
                  <span>Location</span>
                  <div className="iv-input-wrap">
                    <MapPin size={15} />
                    <input
                      type="text"
                      placeholder="e.g. Bengaluru"
                      value={profileForm.location}
                      onChange={(e) => setProfileForm((p) => ({ ...p, location: e.target.value }))}
                    />
                  </div>
                </label>

                <label className="iv-field iv-field-full">
                  <span>Expertise / Interview Focus</span>
                  <textarea
                    rows={3}
                    placeholder="e.g. System Design, React, Python, SQL"
                    value={profileForm.expertise}
                    onChange={(e) => setProfileForm((p) => ({ ...p, expertise: e.target.value }))}
                  />
                </label>
              </div>

              {profileMessage.text && (
                <p className={`iv-alert iv-alert-${profileMessage.type}`}>
                  {profileMessage.text}
                </p>
              )}

              <footer className="iv-modal-footer">
                <button
                  type="button"
                  className="iv-btn-secondary"
                  onClick={() => setProfileModalOpen(false)}
                >
                  Close
                </button>
                <button type="submit" className="iv-btn-primary" disabled={profileSaving}>
                  <Save size={15} />
                  {profileSaving ? 'Saving...' : 'Save Profile'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
