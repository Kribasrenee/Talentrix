import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { Snowflake, Sparkles } from 'lucide-react';

import './FestiveMode.css';

const snowflakes = Array.from({ length: 90 }, (_, index) => ({
  id: index,
  style: {
    left: `${(index * 37) % 100}%`,
    animationDelay: `-${(index * 11) % 42}s`,
    animationDuration: `${32 + (index % 13) * 2}s`,
    opacity: 0.14 + (index % 5) * 0.04,
    '--flake-drift': `${((index * 17) % 45) - 22}px`,
    '--flake-size': `${2 + (index % 3)}px`
  }
}));

function isFestiveSeason(date) {
  return date.getMonth() === 11 ||
    (date.getMonth() === 0 && date.getDate() <= 6);
}

function nextSeasonBoundary(date) {
  if (date.getMonth() === 11) {
    return new Date(date.getFullYear() + 1, 0, 7);
  }

  if (date.getMonth() === 0 && date.getDate() <= 6) {
    return new Date(date.getFullYear(), 0, 7);
  }

  const year = date.getMonth() < 11
    ? date.getFullYear()
    : date.getFullYear() + 1;

  return new Date(year, 11, 1);
}

function getToggleHost(pathname) {
  if (pathname.startsWith('/hr')) {
    return { selector: '.hr-topbar-right', variant: 'hr' };
  }

  if (pathname.startsWith('/candidate-dashboard') || pathname.startsWith('/applied-jobs')) {
    return { selector: '.candidate-topbar-right', variant: 'candidate' };
  }

  if (pathname === '/') {
    return { selector: '.navbar .nav-actions', variant: 'landing' };
  }

  return { selector: '.auth-page .auth-main', variant: 'auth' };
}

function FestiveMode() {
  const { pathname } = useLocation();
  const [festiveEnabled, setFestiveEnabled] = useState(
    () => isFestiveSeason(new Date())
  );
  const [toggleHost, setToggleHost] = useState(null);
  const isSeason = isFestiveSeason(new Date());

  useEffect(() => {
    const { selector, variant } = getToggleHost(pathname);
    let timerId;
    let attempts = 0;
    let cancelled = false;

    const findHost = () => {
      if (cancelled) return;

      const element = document.querySelector(selector);
      if (element) {
        setToggleHost({ element, variant, pathname });
        return;
      }

      attempts += 1;
      if (attempts < 50) {
        timerId = window.setTimeout(findHost, 50);
      }
    };

    findHost();

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      'festive-mode-enabled',
      festiveEnabled
    );

    return () => {
      document.documentElement.classList.remove('festive-mode-enabled');
    };
  }, [festiveEnabled]);

  useEffect(() => {
    let timerId;

    const scheduleSeasonChange = () => {
      const now = new Date();
      const boundary = nextSeasonBoundary(now);
      const delay = Math.min(
        Math.max(boundary.getTime() - now.getTime(), 1000),
        24 * 60 * 60 * 1000
      );

      timerId = window.setTimeout(() => {
        setFestiveEnabled(isFestiveSeason(new Date()));
        scheduleSeasonChange();
      }, delay);
    };

    scheduleSeasonChange();

    return () => window.clearTimeout(timerId);
  }, []);

  if (!isSeason) return null;

  const santaVariant = pathname.startsWith('/hr')
    ? 'hr'
    : pathname.startsWith('/candidate-dashboard') || pathname.startsWith('/applied-jobs')
      ? 'candidate'
      : pathname === '/'
        ? 'landing'
        : 'auth';

  const santaGraphic = (
    <svg
      className={`festive-santa-ride festive-santa-ride--${santaVariant}`}
      viewBox="0 0 180 94"
      focusable="false"
    >
      <path
        d="M27 48c-10-9-5-22 5-25 8-7 21-5 26 3 10-3 17 5 14 15l-10 19-30 2z"
        fill="#287b49"
        stroke="#185d35"
        strokeWidth="2"
      />
      <path d="M41 29c8-8 16-5 18 1l-8 2c-4 0-5 5-8 6z" fill="#3ba85d" />
      <path
        d="M44 58c15-7 24-11 35-10l34 8 14 9-10 14H52c-9-4-13-12-8-21z"
        fill="#dc2935"
        stroke="#9f1827"
        strokeWidth="2"
      />
      <path d="M50 58c18-7 35-7 62 0" fill="none" stroke="#ffd15c" strokeWidth="3" />
      <path d="M62 78h70c8 0 13-4 15-9" fill="none" stroke="#d8e8f4" strokeWidth="4" strokeLinecap="round" />
      <path d="M68 77l-5 8m52-7 5 7" fill="none" stroke="#d8e8f4" strokeWidth="3" strokeLinecap="round" />
      <path d="M82 48c0-10 6-17 17-17s18 7 18 17v13H82z" fill="#d82735" />
      <path d="M99 17c-9 0-14 7-15 16h29c-7-5-10-10-14-16z" fill="#ee2938" />
      <circle cx="99" cy="16" r="5" fill="#fff5e6" />
      <circle cx="100" cy="37" r="15" fill="#f4b988" />
      <path d="M86 38h28v6H86z" fill="#fff5e6" />
      <path d="M86 43c3 13 9 18 14 18s12-5 15-18c-7 4-20 4-29 0z" fill="#fff5e6" />
      <path d="M89 34h9m5 0h8" stroke="#252a3d" strokeWidth="5" strokeLinecap="round" />
      <path d="M91 49c4 3 11 3 15 0" fill="none" stroke="#d98968" strokeWidth="2" strokeLinecap="round" />
      <path d="M84 44 76 40" stroke="#d82735" strokeWidth="7" strokeLinecap="round" />
      <circle cx="75" cy="39" r="4" fill="#fff5e6" />
      <path d="M119 43 126 34" stroke="#d82735" strokeWidth="7" strokeLinecap="round" />
      <circle cx="128" cy="32" r="4" fill="#fff5e6" />
      <path d="M92 61v5m17-5v5" stroke="#ffd15c" strokeWidth="3" />
      <path d="M93 64h15" stroke="#252a3d" strokeWidth="3" />
    </svg>
  );
  const santaHost = toggleHost?.pathname === pathname
    && toggleHost.variant === 'candidate'
    ? toggleHost.element.closest('.candidate-topbar')
    : null;
  const santa = festiveEnabled && santaHost && createPortal(santaGraphic, santaHost);

  const toggle = toggleHost?.pathname === pathname && createPortal(
    <button
      type="button"
      className={`festive-mode-toggle festive-mode-toggle--${toggleHost.variant}`}
      aria-pressed={festiveEnabled}
      aria-label={`Festive mode: ${festiveEnabled ? 'On' : 'Off'}`}
      title={`Festive mode: ${festiveEnabled ? 'On' : 'Off'}`}
      onClick={() => setFestiveEnabled(enabled => !enabled)}
    >
      {festiveEnabled
        ? <Sparkles size={14} aria-hidden="true" />
        : <Snowflake size={14} aria-hidden="true" />}
      <span>Festive mode: {festiveEnabled ? 'On' : 'Off'}</span>
    </button>,
    toggleHost.element
  );

  return (
    <>
      {festiveEnabled && (
        <div className="festive-snowfall" aria-hidden="true">
          {!santaHost && santaVariant !== 'candidate' && santaGraphic}
          {snowflakes.map(({ id, style }) => (
            <span
              className="festive-snowflake"
              key={id}
              style={style}
            />
          ))}
        </div>
      )}

      <div className="festive-controls">
        {toggle}
      </div>
      {santa}
    </>
  );
}

export default FestiveMode;
