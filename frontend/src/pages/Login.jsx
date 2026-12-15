
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import '../styles/Login.css';

function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    alert('Login form validated successfully!');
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
                minLength={8}
                pattern="(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}"
                title="Password must contain at least 8 characters, 1 uppercase letter and 1 special symbol."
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

            <p className="password-hint">
              Minimum 8 characters, 1 uppercase letter and 1 special symbol.
            </p>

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
            <button className="login-button" type="submit">
              Sign In <ArrowRight size={18} />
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
