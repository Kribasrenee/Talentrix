
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import {
  ArrowRight,
  Users,
  Brain,
  CalendarDays,
  Sparkles,
  FileSearch,
  MessageSquareText,
  CheckCircle2,
  Building2,
  UserCheck,
  Bell,
  Star
} from 'lucide-react';

import GhostFibers from '../components/GhostFibers.jsx';
import InfiniteSpiral from '../components/InfiniteSpiral.jsx';
import MaskedHeading from '../components/MaskedHeading.jsx';
import ShineButton from '../components/ShineButton.jsx';

import '../styles/Landing.css';

const images = [
  {
    src: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=600',
    alt: 'Professional team collaboration'
  },
  {
    src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600',
    alt: 'Team working together'
  },
  {
    src: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600',
    alt: 'Business meeting'
  },
  {
    src: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=600',
    alt: 'Office team discussion'
  },
  {
    src: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600',
    alt: 'Professional workplace'
  },
  {
    src: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=600',
    alt: 'Team meeting'
  },
  {
    src: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600',
    alt: 'People collaborating'
  },
  {
    src: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=600',
    alt: 'Modern office'
  }
];

const features = [
  {
    icon: Brain,
    title: 'AI Resume Screening',
    description: 'Analyze resumes and identify candidates whose skills match your job requirements.'
  },
  {
    icon: CalendarDays,
    title: 'Smart Interview Scheduling',
    description: 'Coordinate interviewer availability and manage interview schedules easily.'
  },
  {
    icon: Users,
    title: 'Talent Management',
    description: 'Manage candidates and track every stage of the recruitment journey.'
  },
  {
    icon: FileSearch,
    title: 'Resume Analysis',
    description: 'View candidate skills, matching results and missing qualifications.'
  },
  {
    icon: MessageSquareText,
    title: 'AI Feedback Summary',
    description: 'Turn interviewer feedback into clear summaries and useful insights.'
  },
  {
    icon: Bell,
    title: 'Instant Notifications',
    description: 'Keep candidates, HR teams and interviewers informed about updates.'
  }
];

const steps = [
  {
    number: '01',
    title: 'Create a Job',
    description: 'HR creates a job opening with the required skills, qualifications and job details.'
  },
  {
    number: '02',
    title: 'Apply for Jobs',
    description: 'Candidates explore opportunities and submit their applications with resumes.'
  },
  {
    number: '03',
    title: 'AI Resume Screening',
    description: 'AI analyzes resumes and provides matching insights to help HR review applicants.'
  },
  {
    number: '04',
    title: 'Schedule Interviews',
    description: 'HR assigns interviewers and coordinates available interview time slots.'
  },
  {
    number: '05',
    title: 'Make Better Decisions',
    description: 'Interviewers submit feedback and HR makes the final hiring decision.'
  }
];

function Landing() {
  return (
    <div className="landing-page">

      {/* NAVBAR */}
      <nav className="navbar">
        <Link to="/" className="brand">
          TALENT<span>RIX</span>
        </Link>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#workflow">How It Works</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="nav-actions">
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
              poster="/reel-poster.png"
              fillScale={1.3}
              parallax={34}
              trigger="view"
              spotlight
              spotlightRadius={180}
              outline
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
    glowColor="#A66B86"
    layers={3}
    twist={1.5}
    threads={70}
    fiberStyle="lines"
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
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1000"
              alt="A professional team working together"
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
              poster="/reel-poster.png"
              fontSize={65}
              fillScale={1.3}
              parallax={25}
              trigger="view"
              spotlight
              spotlightRadius={150}
              outline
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
          <div className="section-label">OUR PLATFORM</div>

          <MaskedHeading
            text={"Everything you need\nfor smarter hiring"}
            src="/reel.mp4"
            poster="/reel-poster.png"
            fontSize={55}
            fillScale={1.3}
            parallax={25}
            trigger="view"
            spotlight
            spotlightRadius={150}
            outline
          />

          <p>
            A connected recruitment platform that helps teams
            manage candidates, interviews and hiring decisions.
          </p>
        </div>

        <div className="section-container features-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                className="feature-card"
                key={feature.title}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >
                <div className="feature-icon">
                  <Icon size={24} />
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="workflow-section" id="workflow">
        <div className="section-heading">
          <div className="section-label">SIMPLE PROCESS</div>

          <MaskedHeading
            text="How TALENTRIX works"
            src="/reel.mp4"
            poster="/reel-poster.png"
            fontSize={85}
            fillScale={1.3}
            parallax={25}
            trigger="view"
            spotlight
            spotlightRadius={150}
            outline
          />

          <p>
            Manage the complete recruitment journey through
            a simple and structured workflow.
          </p>
        </div>

        <div className="section-container workflow-list">
          {steps.map((step, index) => (
            <motion.div
              className="workflow-card"
              key={step.number}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
            >
              <div className="workflow-number">{step.number}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* WHY TALENTRIX */}
      <section className="why-section">
        <div className="section-heading">
          <div className="section-label">WHY CHOOSE US</div>
          <h2>A better experience for every role</h2>

          <p>
            TALENTRIX connects every participant in recruitment
            with the tools and information they need.
          </p>
        </div>

        <div className="section-container why-grid">
          <div className="why-card">
            <Building2 size={29} />
            <h3>For HR Teams</h3>
            <p>
              Create job openings, review AI screening insights,
              manage applications and make final hiring decisions.
            </p>
          </div>

          <div className="why-card">
            <UserCheck size={29} />
            <h3>For Candidates</h3>
            <p>
              Discover opportunities, apply for jobs, upload resumes
              and follow application progress.
            </p>
          </div>

          <div className="why-card">
            <Star size={29} />
            <h3>For Interviewers</h3>
            <p>
              Manage availability, attend assigned interviews
              and submit structured feedback.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section" id="contact">
        <motion.div
          className="cta-content"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="section-label">START YOUR JOURNEY</div>

          <MaskedHeading
            text={"Ready for smarter\nrecruitment?"}
            src="/reel.mp4"
            poster="/reel-poster.png"
            fontSize={75}
            fillScale={1.3}
            parallax={25}
            trigger="view"
            spotlight
            spotlightRadius={150}
            outline
          />

          <p>
            Join TALENTRIX and experience a more organized,
            connected and intelligent recruitment process.
          </p>

          <ShineButton to="/register" size="lg">
            Create Your Account <ArrowRight size={18} />
          </ShineButton>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="section-container">
          <div className="footer-top">

            <div>
              <div className="footer-brand">
                TALENT<span>RIX</span>
              </div>

              <p className="footer-description">
                An AI-powered recruitment and interview management
                platform connecting organizations, candidates
                and interviewers.
              </p>
            </div>

            <div>
              <h4>Quick Links</h4>

              <div className="footer-links">
                <a href="#home">Home</a>
                <a href="#about">About Us</a>
                <a href="#features">Features</a>
                <a href="#workflow">How It Works</a>
              </div>
            </div>

            <div>
              <h4>Account</h4>

              <div className="footer-links">
                <Link to="/login">Login</Link>
                <Link to="/register">Create Account</Link>
              </div>
            </div>

          </div>

          <div className="footer-bottom">
            <span>© 2026 TALENTRIX. All rights reserved.</span>
            <span>Discover Talent. Build Your Future.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default Landing;
