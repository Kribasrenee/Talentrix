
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

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        * {
          box-sizing: border-box;
          scroll-behavior: smooth;
        }

        .landing-page {
          min-height: 100vh;
          background: #E6F1E2;
          color: #32292F;
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
        }

        .landing-page a {
          text-decoration: none;
        }

        .section-container {
          width: min(1180px, 86%);
          margin: auto;
        }

        /* NAVBAR */

        .navbar {
          height: 82px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 7%;
          background: rgba(255,255,255,.88);
          backdrop-filter: blur(16px);
          position: sticky;
          top: 0;
          z-index: 100;
          border-bottom: 1px solid rgba(50,41,47,.08);
        }

        .brand {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 27px;
          font-weight: 700;
          letter-spacing: -1px;
          color: #32292F;
        }

        .brand span {
          color: #A66B86;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 30px;
        }

        .nav-links a {
          color: #32292F;
          font-size: 14px;
          font-weight: 600;
          transition: .3s;
        }

        .nav-links a:hover {
          color: #A66B86;
        }

        .nav-actions {
          display: flex;
          gap: 12px;
        }

        .login-btn, .signup-btn {
          padding: 11px 22px;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 700;
          transition: .3s;
        }

        .login-btn {
          border: 1px solid #32292F;
          color: #32292F;
        }

        .signup-btn {
          background: #32292F;
          color: white;
        }

        .login-btn:hover, .signup-btn:hover {
          transform: translateY(-3px);
        }

        /* HERO */

        .hero {
          min-height: 650px;
          padding: 65px 7% 55px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 25px;
          position: relative;
        }

        .hero-content {
          position: relative;
          z-index: 2;
        }

        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: white;
          padding: 10px 16px;
          border-radius: 30px;
          color: #A66B86;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          margin-bottom: 24px;
        }

        .masked-title {
          width: 100%;
          max-width: 650px;
          min-height: 170px;
          margin-bottom: 20px;
        }

        .hero-description {
          font-size: 16px;
          line-height: 1.9;
          color: #665C62;
          max-width: 500px;
          margin-bottom: 30px;
        }

        .hero-buttons {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
        }

        .primary-btn, .secondary-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 15px 23px;
          border-radius: 10px;
          font-weight: 700;
          transition: .3s;
        }

        .primary-btn {
          background: #32292F;
          color: white;
        }

        .secondary-btn {
          background: white;
          color: #32292F;
        }

        .primary-btn:hover, .secondary-btn:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 25px rgba(50,41,47,.12);
        }

        .spiral-container {
          height: 570px;
          width: 100%;
          position: relative;
          overflow: hidden;
        }

        .spiral-container::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle, transparent 35%, #E6F1E2 85%);
          z-index: 1;
          pointer-events: none;
        }

        /* COMMON SECTION */

        .section-heading {
          text-align: center;
          max-width: 700px;
          margin: 0 auto 48px;
        }

        .section-label {
          color: #A66B86;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .section-heading h2 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: clamp(30px, 4vw, 43px);
          line-height: 1.2;
          margin: 0 0 15px;
          letter-spacing: -1.5px;
        }

        .section-heading p {
          color: #766B71;
          line-height: 1.8;
          font-size: 15px;
        }

        /* ABOUT SECTION */

.about-section {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: 100px 7%;
  background: #E6F1E2;
}

.about-background {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  opacity: 0.35;
  pointer-events: none;
}

.about-background > div,
.about-background canvas {
  width: 100% !important;
  height: 100% !important;
}

.about-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 65px;
}

.about-image img {
  width: 100%;
  height: 460px;
  object-fit: cover;
  border-radius: 24px;
  box-shadow: 0 20px 50px rgba(50, 41, 47, 0.12);
}

.about-content {
  position: relative;
  z-index: 2;
}

@media (max-width: 768px) {
  .about-grid {
    grid-template-columns: 1fr;
    gap: 35px;
  }

  .about-image img {
    height: 300px;
  }
}

        .about-image:hover img {
          transform: scale(1.06);
        }

        .about-content {
          position: relative;
        }

        .about-content p {
          color: #766B71;
          font-size: 15px;
          line-height: 1.9;
          margin-bottom: 18px;
        }

        .about-points {
          display: grid;
          gap: 14px;
          margin-top: 25px;
        }

        .about-point {
          display: flex;
          align-items: center;
          gap: 12px;
          font-weight: 600;
          font-size: 14px;
        }

        .about-point svg {
          color: #A66B86;
          flex-shrink: 0;
        }

        /* FEATURES */

        .features-section {
          padding: 90px 7%;
          background: #E6F1E2;
        }

        .features-section .masked-heading {
          width: 100%;
          max-width: 1000px;
          height: 150px;
          margin: 0 auto 20px;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
        }

        .feature-card {
          background: rgba(255,255,255,.9);
          padding: 30px;
          border-radius: 18px;
          border: 1px solid rgba(50,41,47,.06);
          transition: .35s;
        }

        .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 18px 35px rgba(50,41,47,.09);
        }

        .feature-icon {
          width: 52px;
          height: 52px;
          border-radius: 15px;
          background: #E8CDB0;
          display: grid;
          place-items: center;
          color: #32292F;
          margin-bottom: 20px;
        }

        .feature-card h3 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 18px;
          margin: 0 0 10px;
        }

        .feature-card p {
          color: #766B71;
          font-size: 13px;
          line-height: 1.8;
          margin: 0;
        }

        /* WORKFLOW */

        .workflow-section {
          padding: 90px 7%;
          background: white;
        }

        .workflow-section .masked-heading {
          max-width: 900px;
          height: 110px;
          margin: 0 auto 20px;
        }

        .workflow-list {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 16px;
        }

        .workflow-card {
          background: #F8FAF6;
          border: 1px solid #E6EAE2;
          padding: 25px 20px;
          border-radius: 17px;
          transition: .3s;
        }

        .workflow-card:hover {
          transform: translateY(-6px);
          border-color: #A66B86;
        }

        .workflow-number {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 32px;
          font-weight: 700;
          color: #A66B86;
          margin-bottom: 22px;
        }

        .workflow-card h3 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 16px;
          margin-bottom: 10px;
        }

        .workflow-card p {
          color: #766B71;
          font-size: 13px;
          line-height: 1.8;
        }

        /* WHY TALENTRIX */

        .why-section {
          padding: 90px 7%;
          background: #32292F;
          color: white;
        }

        .why-section .section-heading p {
          color: #D5C9D0;
        }

        .why-section .section-label {
          color: #D9B875;
        }

        .why-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
        }

        .why-card {
          padding: 28px;
          border-radius: 17px;
          background: rgba(255,255,255,.07);
          border: 1px solid rgba(255,255,255,.1);
          transition: .3s;
        }

        .why-card:hover {
          background: rgba(255,255,255,.12);
          transform: translateY(-5px);
        }

        .why-card svg {
          color: #D9B875;
          margin-bottom: 17px;
        }

        .why-card h3 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 18px;
          margin: 0 0 10px;
        }

        .why-card p {
          color: #D5C9D0;
          font-size: 13px;
          line-height: 1.8;
          margin: 0;
        }

        /* CTA */

        .cta-section {
          padding: 85px 7%;
          background: #E8CDB0;
          text-align: center;
        }

        .cta-content {
          max-width: 720px;
          margin: auto;
        }

        .cta-section .masked-heading {
          max-width: 1000px;
          height: 150px;
          margin: 0 auto 20px;
        }

        .cta-content p {
          color: #665C62;
          line-height: 1.8;
          margin-bottom: 28px;
        }

        .cta-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #32292F;
          color: white;
          padding: 15px 25px;
          border-radius: 10px;
          font-weight: 700;
          transition: .3s;
        }

        .cta-btn:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 25px rgba(50,41,47,.18);
        }

        /* FOOTER */

        .footer {
          background: #241F23;
          color: white;
          padding: 55px 7% 25px;
        }

        .footer-top {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 50px;
          padding-bottom: 35px;
        }

        .footer-brand {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 26px;
          font-weight: 700;
          margin-bottom: 15px;
        }

        .footer-brand span {
          color: #D9B875;
        }

        .footer-description {
          color: #C8BEC4;
          font-size: 13px;
          line-height: 1.8;
          max-width: 360px;
        }

        .footer h4 {
          font-family: 'Space Grotesk', sans-serif;
          margin: 5px 0 18px;
        }

        .footer-links {
          display: grid;
          gap: 13px;
        }

        .footer-links a {
          color: #C8BEC4;
          font-size: 13px;
          transition: .3s;
        }

        .footer-links a:hover {
          color: #D9B875;
        }

        .footer-bottom {
          border-top: 1px solid rgba(255,255,255,.12);
          padding-top: 22px;
          display: flex;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          color: #B9ADB4;
          font-size: 12px;
        }

        /* RESPONSIVE */

        @media(max-width: 1000px) {
          .workflow-list {
            grid-template-columns: repeat(3, 1fr);
          }

          .hero {
            grid-template-columns: 1fr;
          }

          .spiral-container {
            height: 470px;
          }
        }

        @media(max-width: 800px) {
          .nav-links {
            display: none;
          }

          .about-grid {
            grid-template-columns: 1fr;
            gap: 35px;
          }

          .features-grid,
          .why-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .footer-top {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media(max-width: 600px) {
          .navbar {
            padding: 0 5%;
            height: 72px;
          }

          .brand {
            font-size: 22px;
          }

          .login-btn,
          .signup-btn {
            padding: 9px 12px;
            font-size: 12px;
          }

          .hero {
            padding: 45px 6% 25px;
          }

          .masked-title {
            min-height: 125px;
          }

          .spiral-container {
            height: 380px;
          }

          .features-grid,
          .why-grid,
          .workflow-list {
            grid-template-columns: 1fr;
          }

          .about-section,
          .features-section,
          .workflow-section,
          .why-section {
            padding: 65px 6%;
          }

          .about-image {
            height: 280px;
          }

          .features-section .masked-heading {
            height: 120px;
          }

          .workflow-section .masked-heading {
            height: 80px;
          }

          .cta-section .masked-heading {
            height: 130px;
          }

          .footer-top {
            grid-template-columns: 1fr;
            gap: 28px;
          }

          .footer-bottom {
            flex-direction: column;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          * {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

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
          <Link to="/login" className="login-btn">Login</Link>
          <Link to="/register" className="signup-btn">Sign Up</Link>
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
              poster="/reel-poster.jpg"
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
            <Link to="/register" className="primary-btn">
              Get Started <ArrowRight size={18} />
            </Link>

            <a href="#features" className="secondary-btn">
              Explore Features
            </a>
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
            speed={0.55}
            radius={170}
            cardWidth={125}
            cardHeight={125}
            verticalSpacing={60}
            perspective={1000}
            cardRadius={14}
            centerScale={1.25}
            edgeBlur={5}
            cardsPerTurn={7}
            pauseOnHover
          />
        </motion.div>
      </section>

      {/* ABOUT */}

      <section className="about-section" id="about">

        <div
  className="about-background"
  style={{ background: "rgba(166, 107, 134, 0.3)" }}
>
  <GhostFibers
    glowColor="#A66B86"
    layers={5}
    twist={2}
    threads={150}
    fiberStyle="lines"
    mouseInteraction={true}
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
              poster="/reel-poster.jpg"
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
            poster="/reel-poster.jpg"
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
            poster="/reel-poster.jpg"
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
            poster="/reel-poster.jpg"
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

          <Link to="/register" className="cta-btn">
            Create Your Account <ArrowRight size={18} />
          </Link>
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
