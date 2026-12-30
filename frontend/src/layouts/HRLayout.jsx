
import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  ChartNoAxesCombined,
  Archive,
  Bell,
  Search,
  Menu,
  LogOut,
  Sparkles,
  UserRound,
  ChevronDown,
  KeyRound,
  ShieldCheck,
  X,
  Save,
  Mail,
  Phone,
  Briefcase,
  Eye,
  EyeOff,
  Monitor,
  LockKeyhole,
  CheckCircle2
} from 'lucide-react';

import '../styles/HR.css';
import ThemeToggle from '../components/ThemeToggle.jsx';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const DEFAULT_PROFILE = {
  name: 'HR',
  email: '',
  phone: '',
  designation: 'HR'
};

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('access_token');

  if (!token) {
    throw new Error('Your session has expired. Please log in again.');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = data.detail;
    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(', ')
      : detail || data.message || 'Something went wrong. Please try again.';
    throw new Error(message);
  }

  return data;
}

function mapApiProfile(data) {
  return {
    name: data.full_name || data.name || 'HR',
    email: data.email || '',
    phone: data.phone || '',
    designation: 'HR'
  };
}

function HRLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    window.matchMedia('(max-width: 760px)').matches
  );

  const [searchValue, setSearchValue] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeProfilePanel, setActiveProfilePanel] = useState(null);

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [profileForm, setProfileForm] = useState(DEFAULT_PROFILE);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordMessage, setPasswordMessage] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const appRef = useRef(null);
  const sidebarRef = useRef(null);
  const menuButtonRef = useRef(null);
  const cursorRef = useRef(null);
  const profileRef = useRef(null);
  const closeTimer = useRef(null);
  const hoveredElement = useRef(null);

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

  // Load the signed-in HR user's profile from the backend.
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const data = await apiRequest('/hr/profile');
        if (isMounted) {
          const loadedProfile = mapApiProfile(data);
          setProfile(loadedProfile);
          setProfileForm(loadedProfile);
        }
      } catch (error) {
        if (isMounted) {
          setProfileMessage(error.message);
        }
      } finally {
        if (isMounted) setProfileLoading(false);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const navigation = [
    {
      name: 'Dashboard',
      path: '/hr/dashboard',
      icon: LayoutDashboard,
      end: true
    },
    {
      name: 'Job Openings',
      path: '/hr/dashboard/jobs',
      icon: BriefcaseBusiness
    },
    {
      name: 'Interviewer Management',
      path: '/hr/dashboard/interviewers',
      icon: Users
    },
    {
      name: 'Analytics',
      path: '/hr/dashboard/analytics',
      icon: ChartNoAxesCombined
    },
    {
      name: 'Past Interviews',
      path: '/hr/dashboard/past-interviews',
      icon: Archive
    }
  ];

  // Profile dropdown: close on outside click or Escape.

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const openProfilePanel = (panel) => {
    setProfileOpen(false);
    setActiveProfilePanel(panel);
    setProfileMessage('');
    setPasswordMessage('');

    if (panel === 'profile') {
      setProfileForm({ ...profile });
    }

    if (panel === 'account') {
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    }
  };

  const closeProfilePanel = () => {
    setActiveProfilePanel(null);
    setProfileMessage('');
    setPasswordMessage('');
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const saveProfile = async (event) => {
    event.preventDefault();

    if (!profileForm.name.trim()) {
      setProfileMessage('Please enter your name.');
      return;
    }

    if (!profileForm.email.trim()) {
      setProfileMessage('Please enter your email address.');
      return;
    }

    setProfileSaving(true);
    setProfileMessage('');

    try {
      const data = await apiRequest('/hr/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: profileForm.name.trim(),
          email: profileForm.email.trim(),
          phone: profileForm.phone.trim() || null
        })
      });

      const updatedProfile = mapApiProfile(data);
      setProfile(updatedProfile);
      setProfileForm(updatedProfile);
      setProfileMessage('Profile details saved successfully.');
    } catch (error) {
      setProfileMessage(error.message);
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setPasswordMessage('');
  };

  const submitPasswordChange = async (event) => {
    event.preventDefault();

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      setPasswordMessage('Please complete all password fields.');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordMessage('Your new password must contain at least 8 characters.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage('New password and confirmation do not match.');
      return;
    }

    setPasswordSaving(true);
    setPasswordMessage('');

    try {
      const data = await apiRequest('/hr/change-password', {
        method: 'PUT',
        body: JSON.stringify({
          current_password: passwordForm.currentPassword,
          new_password: passwordForm.newPassword
        })
      });

      setPasswordMessage(data.message || 'Password updated successfully.');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setShowPasswords(false);
    } catch (error) {
      setPasswordMessage(error.message);
    } finally {
      setPasswordSaving(false);
    }
  };

  // Keyboard and custom cursor interactions.

  useEffect(() => {
    const app = appRef.current;
    const cursor = cursorRef.current;

    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (activeProfilePanel) {
          closeProfilePanel();
        } else if (profileOpen) {
          setProfileOpen(false);
        } else if (sidebarOpen) {
          setSidebarOpen(false);

          if (isMobile) {
            menuButtonRef.current?.focus();
          } else {
            sidebarRef.current
              ?.querySelector('.hr-nav-link')
              ?.focus();
          }
        }
      }
    };

    const resetCursor = () => {
      cursor?.classList.add('hr-cursor-hidden');
      cursor?.classList.remove('hr-cursor-expanded');

      hoveredElement.current?.classList.remove(
        'hr-cursor-hovered'
      );

      hoveredElement.current = null;
    };

    const handlePointerMove = (event) => {
      const target =
        event.target instanceof Element ? event.target : null;

      if (!target || !cursor) return;

      if (!app?.contains(target)) {
        resetCursor();
        return;
      }

      cursor.style.setProperty('--cursor-x', `${event.clientX}px`);
      cursor.style.setProperty('--cursor-y', `${event.clientY}px`);

      const textInput = target.closest(
        'input, textarea, select, [contenteditable="true"]'
      );

      cursor.classList.toggle(
        'hr-cursor-hidden',
        Boolean(textInput)
      );

      const nextHovered = target.closest(
        '.hr-welcome, .hr-stat-card, .hr-panel, .hr-ai-note, .hr-dashboard-note, .hr-job-row, .hr-interview-row, .hr-primary-button, .hr-text-button, .hr-interview-action, button, a'
      );

      if (hoveredElement.current !== nextHovered) {
        hoveredElement.current?.classList.remove(
          'hr-cursor-hovered'
        );

        nextHovered?.classList.add('hr-cursor-hovered');
        hoveredElement.current = nextHovered;
      }

      cursor.classList.toggle(
        'hr-cursor-expanded',
        Boolean(nextHovered)
      );
    };

    if (finePointer && !reducedMotion && app && cursor) {
      app.classList.add('hr-cursor-enabled');

      window.addEventListener(
        'pointermove',
        handlePointerMove,
        { passive: true }
      );

      app.addEventListener('pointerleave', resetCursor);
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelSidebarClose();

      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('keydown', handleKeyDown);

      app?.removeEventListener('pointerleave', resetCursor);
      app?.classList.remove('hr-cursor-enabled');

      hoveredElement.current?.classList.remove(
        'hr-cursor-hovered'
      );
    };
  }, [
    activeProfilePanel,
    cancelSidebarClose,
    isMobile,
    profileOpen,
    sidebarOpen
  ]);

  // Detect screen-size changes.

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 760px)');

    const handleMediaChange = (event) => {
      setIsMobile(event.matches);
      setSidebarOpen(false);
    };

    mediaQuery.addEventListener('change', handleMediaChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, []);

  const profileInitial = profile.name.trim().charAt(0).toUpperCase() || 'K';

  return (
    <div className="hr-app" ref={appRef}>

      {/* Mobile overlay */}
      {sidebarOpen && isMobile && (
        <button
          className="hr-mobile-overlay"
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`hr-sidebar${sidebarOpen ? ' hr-sidebar-open' : ''}`}
        id="hr-sidebar"
        ref={sidebarRef}
        aria-hidden={isMobile && !sidebarOpen}
        inert={isMobile && !sidebarOpen}
        onPointerEnter={(event) => {
          if (!isMobile && event.pointerType === 'mouse') {
            openSidebar();
          }
        }}
        onPointerLeave={(event) => {
          if (!isMobile && event.pointerType === 'mouse') {
            closeSidebarSoon();
          }
        }}
        onFocusCapture={() => {
          if (!isMobile) openSidebar();
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            closeSidebarSoon();
          }
        }}
      >
        <div className="hr-brand">
          <div className="hr-brand-icon">
            <Sparkles size={22} />
          </div>
        </div>

        <nav className="hr-navigation" aria-label="HR navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                aria-label={item.name}
                title={item.name}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `hr-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="hr-sidebar-bottom">
          <button
            className="hr-logout"
            type="button"
            aria-label="Log out"
            title="Log out"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Custom cursor */}
      <div className="hr-cursor" ref={cursorRef} aria-hidden="true">
        <span className="hr-cursor-corner hr-cursor-corner--top-left" />
        <span className="hr-cursor-corner hr-cursor-corner--top-right" />
        <span className="hr-cursor-corner hr-cursor-corner--bottom-left" />
        <span className="hr-cursor-corner hr-cursor-corner--bottom-right" />
      </div>

      {/* Main workspace */}
      <main className="hr-main">

        {/* Topbar */}
        <header
          className={`hr-topbar${
            sidebarOpen && !isMobile
              ? ' hr-topbar-sidebar-open'
              : ''
          }`}
        >
          <div className="hr-topbar-right">

            <ThemeToggle className="hr-theme-toggle" />

            <button
              ref={menuButtonRef}
              className="hr-mobile-menu"
              type="button"
              aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-controls="hr-sidebar"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((open) => !open)}
            >
              <Menu size={22} />
            </button>

            <div className="hr-search-area">
              <button
                className="hr-search-button"
                type="button"
                aria-label="Search"
                title="Search"
              >
                <Search size={19} />
              </button>

              <input
                className="hr-search-input"
                type="search"
                placeholder="Search..."
                aria-label="Search dashboard"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
              />
            </div>

            {/* Notifications remain separate */}
            <button
              className="hr-notification-button"
              type="button"
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span />
            </button>

            {/* Profile dropdown */}
            <div className="hr-profile-wrapper" ref={profileRef}>
              <button
                type="button"
                className={`hr-topbar-user ${profileOpen ? 'profile-active' : ''}`}
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                aria-haspopup="true"
              >
                <div className="hr-avatar">{profileInitial}</div>

                <div className="hr-profile-user-info">
                  <strong>{profile.name}</strong>
                  <span>HR</span>
                </div>

                <ChevronDown
                  size={16}
                  className={`hr-profile-chevron ${profileOpen ? 'rotated' : ''}`}
                />
              </button>

              {profileOpen && (
                <div className="hr-profile-dropdown">
                  <button
                    type="button"
                    onClick={() => openProfilePanel('profile')}
                  >
                    <UserRound size={18} />
                    <div>
                      <strong>My Profile</strong>
                      <span>Personal and contact details</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openProfilePanel('account')}
                  >
                    <KeyRound size={18} />
                    <div>
                      <strong>Account Settings</strong>
                      <span>Change your password</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openProfilePanel('security')}
                  >
                    <ShieldCheck size={18} />
                    <div>
                      <strong>Security</strong>
                      <span>Account security and sessions</span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="hr-page-content">
          <Outlet />
        </div>
      </main>

      {/* Profile panels */}
      {activeProfilePanel && (
        <div
          className="hr-settings-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeProfilePanel();
            }
          }}
        >
          <section
            className="hr-settings-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hr-settings-title"
          >
            <div className="hr-settings-header">
              <div>
                <span className="hr-settings-eyebrow">TALENTRIX ACCOUNT</span>

                <h2 id="hr-settings-title">
                  {activeProfilePanel === 'profile' && 'My Profile'}
                  {activeProfilePanel === 'account' && 'Account Settings'}
                  {activeProfilePanel === 'security' && 'Security'}
                </h2>

                <p>
                  {activeProfilePanel === 'profile' && 'Manage your personal and contact information.'}
                  {activeProfilePanel === 'account' && 'Manage your account password.'}
                  {activeProfilePanel === 'security' && 'Review your account security information.'}
                </p>
              </div>

              <button
                type="button"
                className="hr-settings-close"
                onClick={closeProfilePanel}
                aria-label="Close settings"
              >
                <X size={20} />
              </button>
            </div>

            {/* MY PROFILE */}
            {activeProfilePanel === 'profile' && (
              <form className="hr-settings-form" onSubmit={saveProfile}>
                {profileLoading && (
                  <p className="hr-settings-message">Loading your profile...</p>
                )}
                <div className="hr-settings-avatar-row">
                  <div className="hr-settings-avatar">{profileInitial}</div>
                  <div>
                    <strong>{profile.name}</strong>
                    <span>HR Account</span>
                  </div>
                </div>

                <div className="hr-settings-field">
                  <label htmlFor="hr-profile-name">Full Name</label>
                  <div className="hr-settings-input-wrap">
                    <UserRound size={17} />
                    <input
                      id="hr-profile-name"
                      name="name"
                      value={profileForm.name}
                      onChange={handleProfileChange}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                </div>

                <div className="hr-settings-field">
                  <label htmlFor="hr-profile-email">Email Address</label>
                  <div className="hr-settings-input-wrap">
                    <Mail size={17} />
                    <input
                      id="hr-profile-email"
                      name="email"
                      type="email"
                      value={profileForm.email}
                      onChange={handleProfileChange}
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div className="hr-settings-field">
                  <label htmlFor="hr-profile-phone">Phone Number</label>
                  <div className="hr-settings-input-wrap">
                    <Phone size={17} />
                    <input
                      id="hr-profile-phone"
                      name="phone"
                      type="tel"
                      value={profileForm.phone}
                      onChange={handleProfileChange}
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>

                <div className="hr-settings-field">
                  <label htmlFor="hr-profile-designation">Designation</label>
                  <div className="hr-settings-input-wrap">
                    <Briefcase size={17} />
                    <input
                      id="hr-profile-designation"
                      value="HR"
                      readOnly
                    />
                  </div>
                </div>

                {profileMessage && (
                  <p className="hr-settings-message">
                    {profileMessage}
                  </p>
                )}

                <div className="hr-settings-actions">
                  <button
                    type="button"
                    className="hr-settings-cancel"
                    onClick={closeProfilePanel}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="hr-settings-save"
                    disabled={profileSaving || profileLoading}
                  >
                    <Save size={16} />
                    {profileSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}

            {/* ACCOUNT SETTINGS */}
            {activeProfilePanel === 'account' && (
              <form className="hr-settings-form" onSubmit={submitPasswordChange}>
                <div className="hr-settings-info">
                  <LockKeyhole size={20} />
                  <div>
                    <strong>Password Management</strong>
                    <span>Choose a strong password with at least 8 characters.</span>
                  </div>
                </div>

                {[
                  { name: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
                  { name: 'newPassword', label: 'New Password', placeholder: 'Enter new password' },
                  { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Re-enter new password' }
                ].map((field) => (
                  <div className="hr-settings-field" key={field.name}>
                    <label htmlFor={field.name}>{field.label}</label>
                    <div className="hr-settings-input-wrap">
                      <LockKeyhole size={17} />
                      <input
                        id={field.name}
                        name={field.name}
                        type={showPasswords ? 'text' : 'password'}
                        value={passwordForm[field.name]}
                        onChange={handlePasswordChange}
                        placeholder={field.placeholder}
                        autoComplete="off"
                      />
                      <button
                        type="button"
                        className="hr-password-visibility"
                        onClick={() => setShowPasswords((show) => !show)}
                        aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                      >
                        {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>
                ))}

                {passwordMessage && (
                  <p className="hr-settings-message">
                    {passwordMessage}
                  </p>
                )}

                <div className="hr-settings-actions">
                  <button
                    type="button"
                    className="hr-settings-cancel"
                    onClick={closeProfilePanel}
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="hr-settings-save"
                    disabled={passwordSaving}
                  >
                    <KeyRound size={16} />
                    {passwordSaving ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}

            {/* SECURITY */}
            {activeProfilePanel === 'security' && (
              <div className="hr-settings-form">
                <div className="hr-security-status">
                  <div className="hr-security-status-icon">
                    <CheckCircle2 size={22} />
                  </div>
                  <div>
                    <strong>Account session active</strong>
                    <span>You are currently using Talentrix on this browser.</span>
                  </div>
                </div>

                <div className="hr-security-detail">
                  <Monitor size={19} />
                  <div>
                    <strong>Current Session</strong>
                    <span>Current browser and device</span>
                  </div>
                  <span className="hr-security-current">Active</span>
                </div>

                <div className="hr-security-detail">
                  <Mail size={19} />
                  <div>
                    <strong>Account Email</strong>
                    <span>{profile.email || 'Email not added yet'}</span>
                  </div>
                </div>

                <div className="hr-security-detail">
                  <LockKeyhole size={19} />
                  <div>
                    <strong>Password Security</strong>
                    <span>Use Account Settings to request a password change.</span>
                  </div>
                </div>

                <p className="hr-security-note">
                  Detailed login history, multi-factor authentication and session
                  revocation will be available after backend security integration.
                </p>

                <div className="hr-settings-actions">
                  <button
                    type="button"
                    className="hr-settings-cancel"
                    onClick={closeProfilePanel}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="hr-settings-save"
                    onClick={() => openProfilePanel('account')}
                  >
                    <KeyRound size={16} />
                    Account Settings
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default HRLayout;
