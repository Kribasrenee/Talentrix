
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import '../styles/Login.css';

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Login failed. Please try again.');
      }

      // Store JWT token and user details
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Temporary success message
      alert(`Welcome back, ${data.user.full_name}!`);

      // Role-based redirection will be connected to your App.jsx routes.
      const role = data.user.role;

      if (role === 'hr') {
        window.location.href = '/hr-dashboard';
      } else if (role === 'candidate') {
        window.location.href = '/candidate-dashboard';
      } else if (role === 'interviewer') {
        window.location.href = '/interviewer-dashboard';
      } else {
        setError('Unknown user role.');
      }

    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please check whether the backend is running.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">

      {/* Left Branding Section */}
      <motion.div
        className="login-left"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1>TALENTRIX</h1>

        <h2>
          Connecting Talent<br />
          with Opportunity.
        </h2>

        <p>
          A smarter recruitment experience that connects
          the right people with the right opportunities.
        </p>

        <div className="login-decoration">
          <div className="circle circle-one"></div>
          <div className="circle circle-two"></div>
          <div className="circle circle-three"></div>
        </div>

        <span className="left-footer">
          Intelligent Recruitment Platform
        </span>
      </motion.div>

      {/* Right Login Section */}
      <motion.div
        className="login-right"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="login-card">

          <h2>Welcome Back!</h2>

          <p className="login-subtitle">
            Sign in to continue to your account.
          </p>

          <form onSubmit={handleLogin}>

            {/* Email */}
            <label htmlFor="email">Email Address</label>

            <div className="input-box">
              <Mail size={19} />

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <label htmlFor="password">Password</label>

            <div className="input-box">
              <Lock size={19} />

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />
                }
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            {/* Remember and Forgot Password */}
            <div className="login-options">

              <label className="remember">
                <input type="checkbox" />
                Remember me
              </label>

              <a href="/forgot-password">
                Forgot Password?
              </a>

            </div>

            {/* Login Button */}
            <button
              className="login-button"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          {/* Register Link */}
          <p className="signup-text">
            Don't have an account?
            {' '}
            <a href="/register">Create Account</a>
          </p>

        </div>
      </motion.div>

    </div>
  );
}

export default Login;
