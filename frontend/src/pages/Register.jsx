
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, Mail, Lock, Eye, EyeOff,
  ArrowRight, UserPlus
} from 'lucide-react';
import '../styles/Register.css';

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Candidate',
    password: '',
    confirmPassword: '',
    terms: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleRegister = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    if (!formData.terms) {
      alert('Please accept the Terms and Conditions.');
      return;
    }

    alert('Registration form validated successfully!');
  };

  return (
    <div className="register-container">

      {/* Branding Section */}
      <motion.div
        className="register-left"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1>TALENTRIX</h1>

        <h2>
          Your Next<br />
          Opportunity<br />
          Starts Here.
        </h2>

        <p>
          Join a smarter recruitment ecosystem.
          Discover opportunities, connect with
          professionals and grow your career.
        </p>

        <div className="register-decoration">
          <div className="register-circle circle-one"></div>
          <div className="register-circle circle-two"></div>
          <div className="register-circle circle-three"></div>
        </div>

        <span className="register-footer">
          Intelligent Recruitment Platform
        </span>
      </motion.div>

      {/* Registration Form */}
      <motion.div
        className="register-right"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="register-card">

          <div className="register-heading-icon">
            <UserPlus size={25} />
          </div>

          <h2>Create Account</h2>

          <p className="register-subtitle">
            Create your account to get started.
          </p>

          <form onSubmit={handleRegister}>

            <label>Full Name</label>
            <div className="register-input">
              <User size={19} />
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <label>Email Address</label>
            <div className="register-input">
              <Mail size={19} />
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <label>Select Your Role</label>
            <select
              className="register-select"
              name="role"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="Candidate">Candidate</option>
              <option value="HR">HR</option>
              <option value="Interviewer">Interviewer</option>
            </select>

            <label>Password</label>
            <div className="register-input">
              <Lock size={19} />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                pattern="(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}"
                title="Minimum 8 characters, 1 uppercase letter and 1 special symbol."
                required
              />
              <button
                type="button"
                className="register-eye"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <p className="register-hint">
              Minimum 8 characters, 1 uppercase letter and 1 special symbol.
            </p>

            <label>Confirm Password</label>
            <div className="register-input">
              <Lock size={19} />
              <input
                type={showConfirm ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="register-eye"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <label className="register-terms">
              <input
                type="checkbox"
                name="terms"
                checked={formData.terms}
                onChange={handleChange}
              />
              <span>
                I agree to the Terms and Conditions.
              </span>
            </label>

            <button className="register-button" type="submit">
              Create Account <ArrowRight size={18} />
            </button>

          </form>

          <p className="register-login">
            Already have an account?
            <a href="/"> Sign In</a>
          </p>

        </div>
      </motion.div>

    </div>
  );
}

export default Register;
