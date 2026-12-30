import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  LayoutDashboard,
  BriefcaseBusiness,
  CalendarDays,
  Settings,
  LogOut,
  Bell,
  ChevronDown,
  X,
  Sparkles,
  Menu,
  ArrowRight,
  User,
  Sun,
  Moon,
  GraduationCap
} from 'lucide-react';
import ShineButton from '../components/ShineButton.jsx';
import '../styles/Candidate.css';

const SIDEBAR_COLLAPSED = 76;
const SIDEBAR_EXPANDED = 262;
const CURSOR_TARGETS = 'button, a, label, select, summary, [role="button"], .candidate-clickable';
const DASHBOARD_PATH = '/candidate/dashboard';
const CAREER_PATH = '/candidate/career-guidance';

const PAGE_NAMES = {
  '/candidate/applied-jobs': 'Applied Jobs',
  '/candidate/profile': 'My Profile',
  '/candidate/settings': 'Settings',
  [CAREER_PATH]: 'Career Guidance'
};

const notifications = [
  'Welcome to TALENTRIX Career Space.',
  'Add your resume to get better job matches.',
  'Interview invitations will appear here.'
];

function useMedia(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);

  return matches;
}

/* Four gold corner brackets. They follow the pointer and stretch to
   wrap whichever clickable element is hovered. Touch devices skip it. */
function GoldCursor() {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    const el = ref.current;
    if (!el) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = { x: -100, y: -100 };
    const cur = { x: -100, y: -100, w: 26, h: 26 };
    let target = null;
    let frame;

    const onMove = (event) => {
      if (event.pointerType === 'touch') return;
      mouse.x = event.clientX;
      mouse.y = event.clientY;

      const node = event.target instanceof Element ? event.target : null;
      const overText = Boolean(node && node.closest('input, textarea'));
      const hit = !overText && node ? node.closest(CURSOR_TARGETS) : null;

      target = hit && !hit.disabled ? hit : null;
      el.classList.toggle('is-hover', Boolean(target));
      el.classList.toggle('is-hidden', overText);
      el.classList.remove('is-away');
    };

    const onLeave = () => el.classList.add('is-away');

    const tick = () => {
      if (target && !target.isConnected) target = null;

      let tx = mouse.x - 13;
      let ty = mouse.y - 13;
      let tw = 26;
      let th = 26;

      if (target) {
        const r = target.getBoundingClientRect();
        tx = r.left - 6;
        ty = r.top - 6;
        tw = r.width + 12;
        th = r.height + 12;
      }

      const k = reduce ? 1 : target ? 0.24 : 0.4;
      cur.x += (tx - cur.x) * k;
      cur.y += (ty - cur.y) * k;
      cur.w += (tw - cur.w) * k;
      cur.h += (th - cur.h) * k;

      el.style.width = `${cur.w}px`;
      el.style.height = `${cur.h}px`;
      el.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div className="candidate-cursor is-away" ref={ref} aria-hidden="true">
      <span className="cursor-dot" />
      <span className="cursor-corner tl" />
      <span className="cursor-corner tr" />
      <span className="cursor-corner bl" />
      <span className="cursor-corner br" />
    </div>
  );
}

function BrandMark() {
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
      <defs>
        <linearGradient id="talentrixMark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F1D69A" />
          <stop offset="0.5" stopColor="#D9B875" />
          <stop offset="1" stopColor="#9B753D" />
        </linearGradient>
      </defs>
      <path d="M2 6h36l-5.5 8H22.5L17.5 35H10.5l5-21H7.5z" fill="url(#talentrixMark)" />
      <path d="M24 18l10-4-4.5 10z" fill="#F1D69A" opacity="0.85" />
    </svg>
  );
}

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}') || {};
  } catch {
    return {};
  }
}

function CandidateLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMedia('(max-width: 760px)');

  const [savedJobs, setSavedJobs] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [sidebarNear, setSidebarNear] = useState(false);
  const [sidebarFocus, setSidebarFocus] = useState(false);
  const [toast, setToast] = useState('');
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('talentrix-theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const toastTimer = useRef(null);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const user = readUser();
  const candidateName = user.full_name || user.name || 'Candidate';
  const firstName = candidateName.split(' ')[0];
  const expanded = !isMobile && (sidebarNear || sidebarFocus);
  const showLabels = isMobile || expanded;

  const activeNav = PAGE_NAMES[location.pathname] || location.state?.nav || 'Dashboard';

  useEffect(() => {
    try {
      localStorage.setItem('talentrix-theme', theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  /* Close popups on outside click or Escape. */
  useEffect(() => {
    const onDown = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) setNotificationOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setNotificationOpen(false);
        setProfileOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = (message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  /* Open a page and close the menus. */
  const openPage = (path) => {
    setMobileMenuOpen(false);
    setProfileOpen(false);
    navigate(path);
  };

  /* Open the dashboard and tell it which section to show. */
  const openDashboard = (state) => {
    setMobileMenuOpen(false);
    navigate(DASHBOARD_PATH, { state });
  };

  const navigationItems = [
    {
      label: 'Dashboard',
      icon: LayoutDashboard,
      onClick: () => openDashboard({ nav: 'Dashboard', savedOnly: false })
    },
    {
      label: 'Applied Jobs',
      icon: BriefcaseBusiness,
      onClick: () => openPage('/candidate/applied-jobs')
    },
    {
      label: 'Interview Schedule',
      icon: CalendarDays,
      onClick: () => openDashboard({ nav: 'Interview Schedule', section: 'application-overview' })
    },
    {
      label: 'Career Guidance',
      icon: GraduationCap,
      onClick: () => openPage(CAREER_PATH)
    },
    {
      label: 'Settings',
      icon: Settings,
      onClick: () => openPage('/candidate/settings')
    }
  ];

  const sidebarAnimate = isMobile
    ? { x: mobileMenuOpen ? 0 : -290, width: 270, opacity: 1 }
    : { x: 0, width: expanded ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED, opacity: 1 };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="candidate-page"
        data-theme={theme}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <GoldCursor />

        <div className="candidate-background" aria-hidden="true">
          <div className="candidate-bg-grid" />
          <div className="candidate-orb candidate-orb-one" />
          <div className="candidate-orb candidate-orb-two" />
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className="candidate-sidebar-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* SIDEBAR */}
        <motion.aside
          className={`candidate-sidebar ${expanded ? 'is-expanded' : ''}`}
          layoutRoot
          initial={{ x: -60, opacity: 0 }}
          animate={sidebarAnimate}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          onFocus={(event) => {
            if (event.target.matches(':focus-visible')) setSidebarFocus(true);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setSidebarFocus(false);
          }}
          onMouseEnter={() => {
            if (!isMobile) setSidebarNear(true);
          }}
          onMouseLeave={() => {
            if (!isMobile) {
              setSidebarNear(false);
              setSidebarFocus(false);
            }
          }}
        >
          <div className="candidate-brand">
            <BrandMark />
            <AnimatePresence initial={false}>
              {showLabels && (
                <motion.div
                  className="candidate-brand-text"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2>TALENTRIX</h2>
                  <span>Career Space</span>
                </motion.div>
              )}
            </AnimatePresence>
            <button type="button" className="candidate-mobile-close" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
              <X size={18} />
            </button>
          </div>

          <motion.nav className="candidate-navigation" aria-label="Candidate navigation" layoutScroll>
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.label;

              return (
                <button
                  key={item.label}
                  type="button"
                  className={`candidate-nav-item ${active ? 'active' : ''}`}
                  title={item.label}
                  aria-current={active ? 'page' : undefined}
                  onClick={item.onClick}
                >
                  {active && (
                    <motion.span
                      layoutId="candidate-nav-pill"
                      className="candidate-nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon size={20} strokeWidth={1.8} />
                  <AnimatePresence initial={false}>
                    {showLabels && (
                      <motion.span
                        className="candidate-nav-label"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        transition={{ duration: 0.2 }}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </motion.nav>

          <div className="candidate-sidebar-bottom">
            <AnimatePresence initial={false}>
              {showLabels && (
                <motion.div
                  className="candidate-sidebar-help"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 14 }}
                  transition={{ duration: 0.25 }}
                >
                  <Sparkles size={26} strokeWidth={1.5} />
                  <h4>Need career help?</h4>
                  <p>Keep your profile updated to discover better opportunities.</p>
                  <ShineButton
                    size="sm"
                    baseColor="#25221E"
                    lineColor="#D9B875"
                    textColor="#F6F2EA"
                    onClick={() => openDashboard({ nav: 'Dashboard', section: 'resume-section' })}
                  >
                    Update resume <ArrowRight size={14} />
                  </ShineButton>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              className="candidate-nav-item candidate-logout"
              title={!showLabels ? 'Logout' : ''}
              onClick={logout}
            >
              <LogOut size={20} strokeWidth={1.8} />
              <AnimatePresence initial={false}>
                {showLabels && (
                  <motion.span
                    className="candidate-nav-label"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    Logout
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </motion.aside>

        {/* MAIN */}
        <main className="candidate-main">
          <header className="candidate-topbar">
            <div className="candidate-topbar-left">
              <button type="button" className="candidate-menu-button" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu">
                <Menu size={20} />
              </button>
              <div>
                <span className="candidate-breadcrumb">TALENTRIX / CANDIDATE</span>
                <h3>{activeNav}</h3>
              </div>
            </div>

            <div className="candidate-topbar-right">
              <button
                type="button"
                className="candidate-icon-button candidate-theme-toggle"
                onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={theme}
                    className="candidate-theme-icon"
                    initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
                  </motion.span>
                </AnimatePresence>
              </button>

              <div className="candidate-popup-wrap" ref={notificationRef}>
                <button
                  type="button"
                  className="candidate-icon-button"
                  onClick={() => { setNotificationOpen((open) => !open); setProfileOpen(false); }}
                  aria-label="Notifications"
                  aria-expanded={notificationOpen}
                >
                  <Bell size={19} />
                  <span className="candidate-notification-dot" />
                </button>

                <AnimatePresence>
                  {notificationOpen && (
                    <motion.div
                      className="candidate-popup candidate-notification-popup"
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.2 }}
                    >
                      <strong>Notifications</strong>
                      {notifications.map((note, index) => (
                        <motion.p
                          key={note}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.06 * index }}
                        >
                          {note}
                        </motion.p>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="candidate-popup-wrap" ref={profileRef}>
                <button
                  type="button"
                  className="candidate-profile-button"
                  onClick={() => { setProfileOpen((open) => !open); setNotificationOpen(false); }}
                  aria-expanded={profileOpen}
                >
                  <span className="candidate-avatar">{candidateName.charAt(0).toUpperCase()}</span>
                  <span className="candidate-profile-name">{firstName}</span>
                  <ChevronDown size={15} className={profileOpen ? 'flip' : ''} />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      className="candidate-popup candidate-profile-menu"
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="candidate-profile-menu-head">
                        <strong>{candidateName}</strong>
                        <span>Candidate</span>
                      </div>
                      <button type="button" onClick={() => openPage('/candidate/profile')}>
                        <User size={15} /> My Profile
                      </button>
                      <button type="button" onClick={() => openPage(CAREER_PATH)}>
                        <GraduationCap size={15} /> Career Guidance
                      </button>
                      <button type="button" onClick={() => openPage('/candidate/settings')}>
                        <Settings size={15} /> Settings
                      </button>
                      <button type="button" className="danger" onClick={logout}>
                        <LogOut size={15} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          {/* Dashboard / Applied Jobs / Profile / Career Guidance / Settings */}
          <div className="candidate-content">
            <Outlet context={{ savedJobs, setSavedJobs, theme, setTheme, showToast }} />
          </div>
        </main>

        <AnimatePresence>
          {toast && (
            <motion.div
              className="candidate-toast"
              role="status"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.25 }}
            >
              <Sparkles size={15} /> {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
}

export default CandidateLayout;