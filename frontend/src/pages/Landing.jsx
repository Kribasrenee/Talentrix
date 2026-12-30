
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

import {
  ArrowRight,
  Users,
  CalendarDays,
  Sparkles,
  FileSearch,
  MessageSquareText,
  CheckCircle2,
  Building2,
  UserCheck,
  Bell,
  Upload,
  Menu,
  X,
} from 'lucide-react';

import GhostFibers from '../components/GhostFibers.jsx';
import InfiniteSpiral from '../components/InfiniteSpiral.jsx';
import MaskedHeading from '../components/MaskedHeading.jsx';
import ShineButton from '../components/ShineButton.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

import '../styles/Landing.css';

const images = [
  {
    src: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=240&q=70',
    alt: 'Professional team collaboration'
  },
  {
    src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=240&q=70',
    alt: 'Team working together'
  },
  {
    src: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=240&q=70',
    alt: 'Business meeting'
  },
  {
    src: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=240&q=70',
    alt: 'Office team discussion'
  },
  {
    src: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=240&q=70',
    alt: 'Professional workplace'
  },
  {
    src: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=240&q=70',
    alt: 'Team meeting'
  },
  {
    src: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=240&q=70',
    alt: 'People collaborating'
  },
  {
    src: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=240&q=70',
    alt: 'Modern office'
  }
];

const interviewStages = [
  {
    number: '01',
    action: 'Create',
    icon: Building2,
    title: 'Create a Job',
    description: 'HR creates a job opening with the required skills, qualifications and job details.',
    preview: 'job'
  },
  {
    number: '02',
    action: 'Apply',
    icon: UserCheck,
    title: 'Apply for Jobs',
    description: 'Candidates explore opportunities and submit their applications with resumes.',
    preview: 'application'
  },
  {
    number: '03',
    action: 'Screen',
    icon: FileSearch,
    title: 'AI Resume Screening',
    description: 'AI analyzes resumes and provides matching insights to help HR review applicants.',
    preview: 'screening'
  },
  {
    number: '04',
    action: 'Schedule',
    icon: CalendarDays,
    title: 'Schedule Interviews',
    description: 'HR assigns interviewers and coordinates available interview time slots.',
    preview: 'calendar'
  },
  {
    number: '05',
    action: 'Decide',
    icon: MessageSquareText,
    title: 'Make Better Decisions',
    description: 'Interviewers submit feedback, AI summarizes it, and HR makes the final hiring decision.',
    preview: 'feedback'
  }
];

const whyCards = [
  {
    role: 'HR TEAMS',
    title: 'Hire with clarity',
    icon: Building2,
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=760&h=460&q=72',
    imageAlt: 'HR team collaborating around a hiring decision',
    points: [
      'AI-assisted candidate matching',
      'Clear progress tracking',
      'Organized interview scheduling'
    ]
  },
  {
    role: 'CANDIDATES',
    title: 'Apply with confidence',
    icon: UserCheck,
    image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=760&h=460&q=72',
    imageAlt: 'Candidate preparing an application with a collaborative team',
    points: [
      'Easy job applications',
      'Visible application status',
      'Timely notifications'
    ]
  },
  {
    role: 'INTERVIEWERS',
    title: 'Interview without chaos',
    icon: MessageSquareText,
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=760&h=460&q=72',
    imageAlt: 'Interviewers discussing candidate feedback together',
    points: [
      'Candidate details in one place',
      'Clear interview schedule',
      'Simple feedback submission'
    ]
  }
];

function StepPreview({ type }) {
  const previewTitles = {
    job: 'New job opening',
    application: 'Job application',
    screening: 'Resume screening',
    calendar: 'Interview slots',
    feedback: 'Feedback summary'
  };

  return (
    <div className={`timeline-preview timeline-preview--${type}`} aria-hidden="true">
      <div className="preview-toolbar">
        <div className="preview-window-dots">
          <span />
          <span />
          <span />
        </div>
        <span className="preview-toolbar-title">{previewTitles[type]}</span>
        <span className="preview-toolbar-menu">•••</span>
      </div>

      {type === 'job' && (
        <div className="preview-job-form">
          <div className="preview-form-field">
            <span className="preview-caption">Job title</span>
            <strong>Senior Product Designer</strong>
          </div>
          <div className="preview-form-field">
            <span className="preview-caption">Required skills</span>
            <div className="preview-tags">
              <span className="preview-tag preview-tag--matched">Figma</span>
              <span className="preview-tag preview-tag--matched">UX research</span>
              <span className="preview-tag preview-tag--matched">Prototyping</span>
            </div>
          </div>
          <div className="preview-form-footer">
            <span>Draft saved</span>
            <strong>Publish job</strong>
          </div>
        </div>
      )}

      {type === 'application' && (
        <div className="preview-application">
          <div className="preview-job-card">
            <div>
              <span className="preview-caption">Open position</span>
              <strong>Product Designer</strong>
              <small>Talentrix · Remote</small>
            </div>
            <span className="preview-job-badge">Apply</span>
          </div>
          <div className="preview-upload">
            <Upload size={16} aria-hidden="true" />
            <div>
              <strong>Jordan Lee · Resume.pdf</strong>
              <small>Resume uploaded successfully</small>
            </div>
          </div>
        </div>
      )}

      {type === 'screening' && (
        <div className="preview-screening">
          {[
            { name: 'Jordan Lee', score: '94%', width: '94%' },
            { name: 'Morgan Chen', score: '88%', width: '88%' }
          ].map(candidate => (
            <div className="preview-screening-candidate" key={candidate.name}>
              <div>
                <strong>{candidate.name}</strong>
                <span>{candidate.score} match</span>
              </div>
              <div className="preview-score-track">
                <span style={{ width: candidate.width }} />
              </div>
            </div>
          ))}
          <div className="preview-skill-groups">
            <div className="preview-skill-group">
              <span className="preview-caption">Matched</span>
              <div className="preview-tags">
                <span className="preview-tag preview-tag--matched">React</span>
                <span className="preview-tag preview-tag--matched">UX research</span>
              </div>
            </div>
            <div className="preview-skill-group">
              <span className="preview-caption">Missing</span>
              <div className="preview-tags">
                <span className="preview-tag preview-tag--missing">AWS</span>
                <span className="preview-tag preview-tag--missing">Leadership</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {type === 'calendar' && (
        <div className="preview-calendar">
          <div className="preview-calendar-date">
            <span className="preview-calendar-day">TUE</span>
            <strong>12</strong>
            <span>AUG</span>
          </div>
          <div className="preview-time-slots">
            <span>10:00 AM</span>
            <span className="preview-time-slot--selected">11:30 AM</span>
            <span>02:00 PM</span>
          </div>
        </div>
      )}

      {type === 'feedback' && (
        <div className="preview-feedback">
          <div className="preview-feedback-result">
            <span className="preview-caption">Overall assessment</span>
            <strong>Strong match</strong>
          </div>
          <p>Clear communication and strong problem-solving skills.</p>
          <div className="preview-feedback-notes">
            <span>Strength: Technical depth</span>
            <span>Concern: Cloud experience</span>
          </div>
        </div>
      )}
    </div>
  );
}

function Landing() {
  const timelineRef = useRef(null);
  const navbarRef = useRef(null);
  const [navbarScrolled, setNavbarScrolled] = useState(false);
  const [activeNavSection, setActiveNavSection] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion() === true;

  useEffect(() => {
    let frameId = null;

    const updateNavbar = () => {
      frameId = null;

      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, scrollY / maxScroll) : 0;
      navbarRef.current?.style.setProperty('--nav-progress', progress);

      const scrolled = scrollY > 24;
      setNavbarScrolled(current => current === scrolled ? current : scrolled);

      const activationPoint = window.innerHeight * 0.32;
      const sectionIds = ['about', 'features', 'who-its-for'];
      const currentSection = sectionIds
        .filter(id => document.getElementById(id)?.getBoundingClientRect().top <= activationPoint)
        .pop() || null;

      setActiveNavSection(current => current === currentSection ? current : currentSection);
    };

    const scheduleUpdate = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateNavbar);
      }
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    updateNavbar();

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;

    const markers = [...timeline.querySelectorAll('.timeline-step-number')];
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frameId = null;

    const updateTimeline = () => {
      frameId = null;

      const progress = motionPreference.matches
        ? 1
        : Math.min(
            1,
            Math.max(
              0,
              (window.innerHeight * 0.68 - timeline.getBoundingClientRect().top) /
                timeline.getBoundingClientRect().height
            )
          );
      const activeIndex = motionPreference.matches
        ? markers.length - 1
        : progress === 0
          ? -1
          : Math.min(markers.length - 1, Math.floor(progress * markers.length));

      timeline.style.setProperty('--timeline-progress', progress);
      markers.forEach((marker, index) => {
        marker.classList.toggle('is-active', index === activeIndex);
        marker.classList.toggle('is-complete', index < activeIndex);
      });
    };

    const scheduleUpdate = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateTimeline);
      }
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    motionPreference.addEventListener('change', scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      motionPreference.removeEventListener('change', scheduleUpdate);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div className="landing-page">

      {/* NAVBAR */}
      <nav
        className={`navbar${navbarScrolled ? ' navbar--scrolled' : ''}`}
        ref={navbarRef}
      >
        <a href="#home" className="brand" onClick={() => setMobileMenuOpen(false)}>
          <span className="brand-icon" aria-hidden="true">T</span>
          <span className="brand-word">TALENT<span>RIX</span></span>
        </a>

        <button
          className="navbar-toggle"
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMobileMenuOpen(open => !open)}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div
          className={`navbar-menu${mobileMenuOpen ? ' is-open' : ''}`}
          id="primary-navigation"
        >
          <div className="nav-links">
            <a
              href="#about"
              className={activeNavSection === 'about' ? 'active' : ''}
              aria-current={activeNavSection === 'about' ? 'location' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </a>
            <a
              href="#features"
              className={activeNavSection === 'features' ? 'active' : ''}
              aria-current={activeNavSection === 'features' ? 'location' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              What We Do
            </a>
            <a
              href="#who-its-for"
              className={activeNavSection === 'who-its-for' ? 'active' : ''}
              aria-current={activeNavSection === 'who-its-for' ? 'location' : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              Who Is It For
            </a>
          </div>

          <div className="nav-actions">
            <ThemeToggle className="landing-theme-toggle" />
            <ShineButton
              to="/login"
              size="sm"
              baseColor="#FFFFFF"
              textColor="#32292F"
              lineColor="#A66B86"
            >
              Login
            </ShineButton>

            <ShineButton to="/register" size="sm">
              Sign Up
            </ShineButton>
          </div>
        </div>
        <span className="navbar-progress" aria-hidden="true" />
      </nav>

      {/* HERO */}
      <section className="hero" id="home">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, x: -45 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
        >
          <div className="eyebrow">
            <Sparkles size={15} />
            SMARTER RECRUITMENT STARTS HERE
          </div>

          <div className="masked-title">
            <MaskedHeading
              text={'Discover Talent.\nBuild Your Future.'}
              src="/reel.mp4"
              poster="/reel-poster.jpg"
              fillScale={1.3}
              parallax={34}
              trigger="view"
              spotlight
              spotlightRadius={180}
              outline
              playVideo
            />
          </div>

          <p className="hero-description">
            Transform your recruitment process with TALENTRIX.
            Discover skilled candidates, simplify interviews and
            make smarter hiring decisions with AI-powered insights.
          </p>

          <div className="hero-buttons">
            <ShineButton to="/register" size="lg">
              Get Started <ArrowRight size={18} />
            </ShineButton>

            <ShineButton
              href="#features"
              size="lg"
              baseColor="#FFFFFF"
              textColor="#32292F"
              lineColor="#A66B86"
            >
              Explore Features
            </ShineButton>
          </div>
        </motion.div>

        <motion.div
          className="spiral-container"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2 }}
        >
       <InfiniteSpiral
  items={images}
  animationMode="all"
  speed={0.25}
  radius={150}
  cardWidth={105}
  cardHeight={105}
  verticalSpacing={50}
  perspective={800}
  cardRadius={14}
  centerScale={1.15}
  edgeBlur={3}
  cardsPerTurn={5}
  pauseOnHover
/>
        </motion.div>
      </section>

      {/* ABOUT */}
      <section className="about-section" id="about">

<div className="about-background">
  <GhostFibers
    glowColor="var(--theme-gold)"
    layers={3}
    twist={1.5}
    threads={70}
    fiberStyle="lines"
    intro={false}
    mouseInteraction={false}
  />
</div>

        <div className="section-container about-grid">

          <motion.div
            className="about-image"
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&h=700&q=75"
              alt="A professional team working together"
              loading="lazy"
              decoding="async"
            />
          </motion.div>

          <motion.div
            className="about-content"
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="section-label">ABOUT TALENTRIX</div>

            <MaskedHeading
              text={"Recruitment made\nsmarter, simpler\nand faster."}
              src="/reel.mp4"
              poster="/reel-poster.jpg"
              fontSize={65}
              fillScale={1.3}
              parallax={25}
              trigger="view"
              spotlight
              spotlightRadius={150}
              outline
              playVideo
            />

            <p>
              TALENTRIX is an AI-powered recruitment and interview
              management platform designed to simplify the hiring process.
              It brings HR teams, candidates and interviewers together
              in one organized platform.
            </p>

            <p>
              From job creation and resume screening to interview
              scheduling and feedback management, TALENTRIX helps
              organizations manage their recruitment journey efficiently.
            </p>

            <div className="about-points">
              <div className="about-point">
                <CheckCircle2 size={19} />
                AI-assisted candidate matching
              </div>

              <div className="about-point">
                <CheckCircle2 size={19} />
                Organized interview management
              </div>

              <div className="about-point">
                <CheckCircle2 size={19} />
                Clear recruitment progress tracking
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <div className="section-label">WHAT WE DO</div>

          <h2 className="features-heading">
            <span>One place for the whole</span>
            <span>Interview Process</span>
          </h2>

          <p>
            A connected recruitment platform that helps teams
            manage candidates, interviews and hiring decisions.
          </p>
        </div>

        <div className="interview-timeline" ref={timelineRef}>
          <div className="timeline-progress-track" aria-hidden="true">
            <div className="timeline-progress-fill" />
          </div>

          <ol className="timeline-steps">
            {interviewStages.map((stage, index) => {
              const Icon = stage.icon;

              return (
                <motion.li
                  className={`timeline-step ${index % 2 ? 'timeline-step--reverse' : ''}`}
                  key={stage.number}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45 }}
                >
                  <div className="timeline-step-card">
                    <div className="timeline-step-heading">
                      <div>
                        <span className="timeline-step-action">{stage.action}</span>
                        <h3>{stage.title}</h3>
                      </div>
                      <span className="timeline-step-icon">
                        <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                    </div>
                    <p>{stage.description}</p>
                  </div>

                  <span className="timeline-step-number" aria-hidden="true">
                    {stage.number}
                  </span>

                  <StepPreview type={stage.preview} />
                </motion.li>
              );
            })}
          </ol>
        </div>

        <div className="notification-strip">
          <div className="notification-point">
            <span className="notification-strip-icon">
              <Users size={21} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h3>Talent Management</h3>
              <p>Track every candidate at every stage.</p>
            </div>
          </div>
          <div className="notification-point">
            <span className="notification-strip-icon">
              <Bell size={21} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h3>Instant Notifications</h3>
              <p>Keep candidates, HR teams and interviewers informed.</p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY TALENTRIX */}
      <section className="why-section" id="who-its-for">
        <div className="why-background" aria-hidden="true">
          <GhostFibers
            glowColor="var(--theme-gold)"
            layers={3}
            twist={1.5}
            threads={70}
            fiberStyle="lines"
            intro={false}
            mouseInteraction={false}
          />
        </div>

        <div className="section-heading">
          <div className="section-label">WHY CHOOSE US</div>
          <h2>A better experience for <span>every role</span></h2>

          <p>
            TALENTRIX connects every participant in recruitment
            with the tools and information they need.
          </p>
        </div>

        <div className="section-container why-grid">
          {whyCards.map(({ role, title, icon: Icon, image, imageAlt, points }, index) => (
            <motion.article
              className="why-card"
              key={role}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.12 }}
            >
              <div className="why-card-image">
                <img src={image} alt={imageAlt} loading="lazy" decoding="async" />
              </div>
              <span className="why-card-icon">
                <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div className="why-card-content">
                <span className="why-card-role">{role}</span>
                <h3>{title}</h3>
                <ul>
                  {points.map(point => (
                    <li key={point}>
                      <CheckCircle2 size={17} strokeWidth={2} aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section" id="contact">
        <div className="cta-background" aria-hidden="true">
          <GhostFibers
            glowColor="var(--theme-gold)"
            layers={3}
            twist={1.5}
            threads={70}
            fiberStyle="lines"
            intro={false}
            mouseInteraction={false}
          />
        </div>

        <div className="section-container cta-content">
          <motion.div
            className="cta-copy"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <div className="section-label">START YOUR JOURNEY</div>
            <h2 className="cta-heading">
              Ready for <span>smarter recruitment?</span>
            </h2>

            <p>
              Join TALENTRIX and experience a more organized,
              connected and intelligent recruitment process.
            </p>

            <div className="cta-actions">
              <Link to="/register" className="cta-primary-button">
                Create Your Account
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a href="#features" className="cta-secondary-button">
                See How It Works
              </a>
            </div>
          </motion.div>

          <motion.div
            className="cta-image"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.12 }}
          >
            <img
              src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=900&h=700&q=75"
              alt="A hiring team collaborating in an interview meeting"
              loading="lazy"
              decoding="async"
            />
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-brand">
          TALENT<span>RIX</span>
        </div>
        <span className="footer-copyright">
          &copy; 2026 TALENTRIX. All rights reserved.
        </span>
      </footer>

    </div>
  );
}

export default Landing;
