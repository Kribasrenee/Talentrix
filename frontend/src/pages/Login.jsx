import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CircleAlert, Eye, EyeOff, LoaderCircle, Lock, Mail } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const submitLock = useRef(false);
  const toastId = useRef(0);
  const redirectTimer = useRef(null);

  useEffect(() => () => {
    if (redirectTimer.current !== null) {
      window.clearTimeout(redirectTimer.current);
    }
  }, []);

  const notify = (type, title, message) => {
    toastId.current += 1;
    setToast({ id: toastId.current, type, title, message });
  };

  const dismissToast = (id) => {
    setToast((current) => (current?.id === id ? null : current));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    if (submitLock.current) return;

    submitLock.current = true;
    setError('');
    setToast(null);
    setLoading(true);

    let credentialFailure = false;
    let redirectScheduled = false;

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        credentialFailure = [400, 401, 403, 422].includes(response.status);
        const reason = credentialFailure
          ? 'Incorrect email or password'
          : typeof data.detail === 'string'
            ? data.detail
            : 'Unable to sign in. Please try again.';
        throw new Error(reason);
      }

      const redirectByRole = {
        hr: '/hr/dashboard',
        candidate: '/candidate-dashboard',
        interviewer: '/interviewer-dashboard',
      };
      const destination = redirectByRole[data.user.role];

      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (!destination) {
        throw new Error('Unknown user role.');
      }

      notify('success', 'Welcome back!', 'You’re signed in. Taking you to your dashboard…');
      redirectScheduled = true;
      redirectTimer.current = window.setTimeout(() => {
        window.location.href = destination;
      }, 1500);
    } catch (loginError) {
      const message = loginError.message === 'Failed to fetch'
        ? 'Cannot connect to the server. Please check whether the backend is running.'
        : loginError.message;

      setError(credentialFailure ? 'Incorrect email or password' : '');
      notify('error', 'Sign in failed', message);
      submitLock.current = false;
    } finally {
      if (!redirectScheduled) {
        setLoading(false);
      }
    }
  };

  return (
    <AuthLayout
      page="login"
      heading={<>Connecting Talent<br />with Opportunity.</>}
      description="A smarter recruitment experience that connects the right people with the right opportunities."
      toast={toast}
      onToastDismiss={dismissToast}
    >
      <div className="login-card">
        <h2>Welcome Back!</h2>
        <p className="login-subtitle">Sign in to continue to your account.</p>

        <form onSubmit={handleLogin}>
          <label htmlFor="email">Email Address</label>
          <div className="input-box">
            <Mail size={19} aria-hidden="true" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <label htmlFor="password">Password</label>
          <div className={`input-box${error ? ' is-invalid' : ''}`}>
            <Lock size={19} aria-hidden="true" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) setError('');
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'login-error' : undefined}
              required
            />
            <button
              type="button"
              className="eye-button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {error && (
            <p className="auth-field-error" id="login-error" role="alert">
              <CircleAlert size={14} aria-hidden="true" />
              {error}
            </p>
          )}

          <div className="login-options">
            <label className="remember">
              <input type="checkbox" />
              Remember me
            </label>
            <a href="/forgot-password">Forgot Password?</a>
          </div>

          <button className="login-button" type="submit" disabled={loading}>
            {loading ? (
              <>
                <LoaderCircle className="auth-spinner" size={18} aria-hidden="true" />
                Signing In…
              </>
            ) : (
              <>
                Sign In <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <p className="signup-text">
          Don&apos;t have an account? <a href="/register">Create Account</a>
        </p>
      </div>
    </AuthLayout>
  );
}

export default Login;

