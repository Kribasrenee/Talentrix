import { lazy, Suspense, useEffect, useRef } from 'react';
import { AlertCircle, ArrowLeft, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import '../styles/Auth.css';
import ThemeToggle from './ThemeToggle.jsx';
import { useTheme } from '../theme/ThemeContext.jsx';
import SplitFlapText from './SplitFlapText.jsx';

const Topography = lazy(() => import('./Topography.jsx'));

function AuthToast({ toast, onDismiss }) {
  const dismissRef = useRef(onDismiss);
  const activeToastId = toast?.id;

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (activeToastId === undefined) return undefined;

    const timer = window.setTimeout(() => {
      dismissRef.current(activeToastId);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [activeToastId]);

  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div
      className={`auth-toast auth-toast--${toast.type}`}
      role={isSuccess ? 'status' : 'alert'}
      aria-live={isSuccess ? 'polite' : 'assertive'}
    >
      <div className={`auth-toast-icon${isSuccess ? ' auth-toast-icon--success' : ' auth-toast-icon--error'}`} aria-hidden="true">
        <svg viewBox="0 0 48 48">
          <circle className="auth-toast-circle" cx="24" cy="24" r="20" />
          {isSuccess ? (
            <path className="auth-toast-mark-path" d="m14 24 7 7 14-15" />
          ) : (
            <>
              <path className="auth-toast-mark-path" d="m17 17 14 14" />
              <path className="auth-toast-mark-path auth-toast-mark-path--second" d="m31 17-14 14" />
            </>
          )}
        </svg>
        {isSuccess && (
          <>
            <span className="auth-spark auth-spark--one" />
            <span className="auth-spark auth-spark--two" />
            <span className="auth-spark auth-spark--three" />
            <span className="auth-spark auth-spark--four" />
          </>
        )}
        {!isSuccess && <AlertCircle className="auth-toast-alert" size={14} />}
      </div>

      <div className="auth-toast-copy">
        <strong>{toast.title}</strong>
        <p>{toast.message}</p>
      </div>

      <button
        className="auth-toast-close"
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
      >
        <X size={17} />
      </button>

      <span className="auth-toast-progress" aria-hidden="true" />
    </div>
  );
}

function AuthProgress() {
  return (
    <div className="auth-process">
      <div className="auth-process-track" aria-hidden="true">
        <span className="auth-process-glow" />
      </div>
      <ol aria-label="Recruitment process">
        {['Apply', 'Screen', 'Interview', 'Hired'].map((step) => (
          <li key={step}>
            <span className="auth-process-dot" aria-hidden="true" />
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function AuthLayout({ page, description, children, toast, onToastDismiss }) {
  const { theme } = useTheme();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div className={`auth-page auth-page--${page}`}>
      <div className="auth-layout">
        <aside className="auth-brand-panel">
          <Suspense fallback={null}>
            <Topography
              className="auth-topography-effect"
              color={theme === 'dark' ? '#d9b766' : '#d9b872'}
              lineCount={16}
              lineWidth={0.65}
              majorLines
              elevation={1}
              scale={1.4}
              tilt={38}
              speed={reduceMotion ? 0 : 0.12}
              fog={0.58}
              glow={0.3}
              brightness={theme === 'dark' ? 0.7 : 0.5}
              opacity={theme === 'dark' ? 0.16 : 0.1}
              mouseInteraction={!reduceMotion}
              hoverEffect="trace"
              markers="none"
              intro={!reduceMotion}
              lightMode={false}
              aria-hidden="true"
            />
          </Suspense>
          <Link className="auth-logo" to="/" aria-label="Talentrix home">
            <span>TALENT</span><strong>RIX</strong>
          </Link>

          <div className="auth-brand-copy">
            <SplitFlapText
              text={page === 'login'
                ? 'Connecting Talent with Opportunity.'
                : 'Your Next Opportunity Starts Here.'}
              padTo={page === 'login' ? 39 : 36}
              align="left"
              loop={false}
              intro={!reduceMotion}
              tileStyle="minimal"
              flipsPerChar={reduceMotion ? 0 : 5}
              stagger={reduceMotion ? 0 : 0.018}
              flipDuration={reduceMotion ? 0 : 0.09}
              fontSize={50}
              gap={1}
              tileColor="transparent"
              textColor="#FFFFFF"
              className="auth-brand-title"
            />
            <p>{description}</p>
          </div>

          <AuthProgress />

          <span className="auth-brand-footer">
            Intelligent Recruitment Platform
          </span>
        </aside>

        <main className="auth-main">
          <ThemeToggle className="auth-theme-toggle" />
          <div className="auth-wave-lines" aria-hidden="true">
            <svg viewBox="0 0 900 900" preserveAspectRatio="xMidYMid slice">
              <path d="M-80 250C120 70 245 110 390 260s255 215 435 20 240-170 345-80" />
              <path d="M-100 285C105 105 250 140 400 290s245 210 430 25 245-165 350-70" />
              <path d="M-120 320C90 140 255 170 410 320s235 205 425 30 250-160 355-60" />
              <path d="M-140 355C75 175 260 200 420 350s225 200 420 35 255-155 360-50" />
              <path d="M-160 390C60 210 265 230 430 380s215 195 415 40 260-150 365-40" />
              <path d="M-100 650C105 470 250 505 400 655s245 210 430 25 245-165 350-70" />
              <path d="M-120 685C90 505 255 535 410 685s235 205 425 30 250-160 355-60" />
              <path d="M-140 720C75 540 260 565 420 715s225 200 420 35 255-155 360-50" />
            </svg>
          </div>

          <div className="auth-form-stack">
            <Link className="auth-back-link" to="/">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to home
            </Link>
            <section className="auth-card">
              {children}
            </section>
          </div>
        </main>
      </div>

      <AuthToast toast={toast} onDismiss={onToastDismiss} />
    </div>
  );
}

export default AuthLayout;
