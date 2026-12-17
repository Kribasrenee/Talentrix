
import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useAnimationControls } from 'framer-motion';
import {
  ArrowRight, Check, Eye, EyeOff, Lock, Mail, User, UserPlus
} from 'lucide-react';
import { checkTransition, errorTransition, formItem, heroItem } from '../animations';
import '../styles/Register.css';

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const confirmAnimation = useAnimationControls();
  const termsAnimation = useAnimationControls();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Candidate',
    accessCode: '',
    password: '',
    confirmPassword: '',
    terms: false
  });

  const passwordRules = [
    { label: 'At least 8 characters', met: formData.password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(formData.password) },
    { label: 'One special symbol', met: /[^A-Za-z0-9]/.test(formData.password) }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setIsSuccess(false);
    setApiError('');

    setFormData((current) => ({
      ...current,
      [name]: nextValue,
      ...(name === 'role' && value === 'Candidate' ? { accessCode: '' } : {})
    }));

    if (name === 'terms' && checked) {
      setErrors((current) => ({ ...current, terms: false }));
    }

    if (name === 'password' || name === 'confirmPassword') {
      setErrors((current) => ({ ...current, passwordMismatch: false }));
    }
  };

  // Register user using FastAPI backend
  const handleRegister = async (e) => {
    e.preventDefault();

    setApiError('');
    setIsSuccess(false);

    const nextErrors = {
      passwordMismatch: formData.password !== formData.confirmPassword,
      terms: !formData.terms
    };

    setErrors(nextErrors);

    if (nextErrors.passwordMismatch) {
      confirmAnimation.start({
        x: [0, -6, 6, -4, 4, 0],
        transition: { duration: 0.35 }
      });
    }

    if (nextErrors.terms) {
      termsAnimation.start({
        x: [0, -6, 6, -4, 4, 0],
        transition: { duration: 0.35 }
      });
    }

    if (nextErrors.passwordMismatch || nextErrors.terms) return;

    setLoading(true);

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            full_name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
            role: formData.role.toLowerCase(),
            access_code: formData.role === 'Candidate'
              ? null
              : formData.accessCode
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || 'Registration failed. Please try again.'
        );
      }

      setIsSuccess(true);

      alert('Account created successfully! Please sign in.');

      window.location.href = '/';

    } catch (error) {
      setApiError(
        error.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please check whether the backend is running.'
          : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const eyeIcon = (visible) => (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={visible ? 'visible' : 'hidden'}
        className="register-eye-icon"
        initial={{ opacity: 0, scale: 0.7, rotate: -25 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={{ opacity: 0, scale: 0.7, rotate: 25 }}
        transition={{ duration: 0.16 }}
      >
        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
      </motion.span>
    </AnimatePresence>
  );

  return (
    <MotionConfig reducedMotion="user">
    <div className="register-container">
      <div className="register-left">
        <motion.h1 variants={heroItem} custom={0} initial="hidden" animate="visible">
          TALENTRIX
        </motion.h1>

        <h2>
          <motion.span variants={heroItem} custom={1} initial="hidden" animate="visible">
            Your Next
          </motion.span>
          <motion.span variants={heroItem} custom={2} initial="hidden" animate="visible">
            Opportunity
          </motion.span>
          <motion.span variants={heroItem} custom={3} initial="hidden" animate="visible">
            Starts Here.
          </motion.span>
        </h2>

        <motion.p variants={heroItem} custom={4} initial="hidden" animate="visible">
          Join a smarter recruitment ecosystem.
          Discover opportunities, connect with
          professionals and grow your career.
        </motion.p>

        <div className="register-decoration" aria-hidden="true">
          <div className="register-circle circle-one"></div>
          <div className="register-circle circle-two"></div>
          <div className="register-circle circle-three"></div>
        </div>

        <motion.span
          className="register-footer"
          variants={heroItem}
          custom={5}
          initial="hidden"
          animate="visible"
        >
          Intelligent Recruitment Platform
        </motion.span>
      </div>

      <motion.div
        className="register-right"
        initial={{ opacity: 0, x: 34 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="register-card">
          <motion.div
            className="register-heading-icon"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.4 }}
          >
            <UserPlus size={25} />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.4 }}
          >
            Create Account
          </motion.h2>

          <motion.p
            className="register-subtitle"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.4 }}
          >
            Create your account to get started.
          </motion.p>

          <motion.form
            onSubmit={handleRegister}
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { delayChildren: 0.3, staggerChildren: 0.08 } }
            }}
          >
            {apiError && (
              <p className="register-error" role="alert">
                {apiError}
              </p>
            )}

            <motion.div className="register-field" variants={formItem}>
              <label htmlFor="name">Full Name</label>
              <div className="register-input">
                <User size={19} />
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </motion.div>

            <motion.div className="register-field" variants={formItem}>
              <label htmlFor="email">Email Address</label>
              <div className="register-input">
                <Mail size={19} />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </motion.div>

            <motion.div className="register-field" variants={formItem}>
              <label htmlFor="role">Select Your Role</label>
              <select
                className="register-select"
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="Candidate">Candidate</option>
                <option value="HR">HR</option>
                <option value="Interviewer">Interviewer</option>
              </select>
            </motion.div>

            <AnimatePresence initial={false}>
              {formData.role !== 'Candidate' && (
                <motion.div
                  className="register-field register-access-field"
                  key="access-code"
                  variants={formItem}
                  initial={{ opacity: 0, height: 0, y: -8 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <label htmlFor="accessCode">Access Code</label>
                  <div className="register-input">
                    <Lock size={19} />
                    <input
                      id="accessCode"
                      type="text"
                      name="accessCode"
                      placeholder="Enter your access code"
                      value={formData.accessCode}
                      onChange={handleChange}
                      autoComplete="off"
                      required
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div className="register-field register-password-field" variants={formItem}>
              <label htmlFor="password">Password</label>
              <div className="register-input">
                <Lock size={19} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  minLength={8}
                  pattern="(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}"
                  title="Minimum 8 characters, 1 uppercase letter and 1 special symbol."
                  required
                />
                <motion.button
                  type="button"
                  className="register-eye"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((visible) => !visible)}
                  whileTap={{ scale: 0.88, rotate: 8 }}
                >
                  {eyeIcon(showPassword)}
                </motion.button>
              </div>

              <AnimatePresence initial={false}>
                {passwordFocused && (
                  <motion.ul
                    className="register-password-rules"
                    initial={{ opacity: 0, y: -5, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -5, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {passwordRules.map((rule) => (
                      <li className={rule.met ? 'is-met' : ''} key={rule.label}>
                        <Check size={12} aria-hidden="true" />
                        {rule.label}
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div
              className="register-field register-confirm-field"
              variants={formItem}
              animate={confirmAnimation}
            >
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div
                className={`register-input${formData.confirmPassword && formData.password === formData.confirmPassword ? ' is-match' : ''}${errors.passwordMismatch ? ' is-invalid' : ''}`}
              >
                <Lock size={19} />
                <input
                  id="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.passwordMismatch)}
                  required
                />
                <motion.button
                  type="button"
                  className="register-eye"
                  aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                  onClick={() => setShowConfirm((visible) => !visible)}
                  whileTap={{ scale: 0.88, rotate: 8 }}
                >
                  {eyeIcon(showConfirm)}
                </motion.button>
              </div>
              <AnimatePresence initial={false}>
                {errors.passwordMismatch && (
                  <motion.p
                    className="register-error"
                    variants={errorTransition}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    role="alert"
                  >
                    Passwords do not match.
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div className="register-terms-field" variants={formItem} animate={termsAnimation}>
              <label className="register-terms">
                <input
                  type="checkbox"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.terms)}
                />
                <span className="register-checkbox" aria-hidden="true">
                  <motion.svg viewBox="0 0 16 16">
                    <motion.path
                      d="m3 8 3.2 3.2L13 4.8"
                      variants={checkTransition}
                      initial="hidden"
                      animate={formData.terms ? 'visible' : 'hidden'}
                    />
                  </motion.svg>
                </span>
                <span>I agree to the Terms and Conditions.</span>
              </label>
              <AnimatePresence initial={false}>
                {errors.terms && (
                  <motion.p
                    className="register-error"
                    variants={errorTransition}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    role="alert"
                  >
                    Please accept the Terms and Conditions.
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.button
              className={`register-button${isSuccess ? ' is-success' : ''}`}
              type="submit"
              disabled={loading}
              variants={formItem}
              whileHover={!isSuccess && !loading ? { y: -2 } : undefined}
              whileTap={!isSuccess && !loading ? { scale: 0.97 } : undefined}
            >
              {loading ? (
                'Creating Account...'
              ) : isSuccess ? (
                <>
                  Account Created
                  <motion.span
                    className="register-success-check"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 16 }}
                  >
                    <Check size={18} />
                  </motion.span>
                </>
              ) : (
                <>
                  Create Account <ArrowRight size={18} />
                </>
              )}
            </motion.button>
          </motion.form>

          <p className="register-login">
            Already have an account?
            <a href="/"> Sign In</a>
          </p>
        </div>
      </motion.div>
    </div>
    </MotionConfig>
  );
}

export default Register;
