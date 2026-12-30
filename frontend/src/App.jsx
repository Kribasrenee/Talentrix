import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom';

import { pageTransition } from './animations';
import FestiveMode from './components/FestiveMode.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Public Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';

// Candidate Layout and Pages
import CandidateLayout from './layouts/CandidateLayout';
import Candidate from './pages/candidate/Candidate';
import CandidateProfile from './pages/candidate/CandidateProfile';
import CandidateSettings from './pages/candidate/CandidateSettings';
import CareerGuidance from './pages/candidate/CareerGuidance';

// HR Layout and Pages
import HRLayout from './layouts/HRLayout';
import HRDashboard from './pages/hr/HRDashboard';
import JobOpenings from './pages/hr/JobOpenings';
import InterviewerManagement from './pages/hr/InterviewerManagement';
import Analytics from './pages/hr/Analytics';
import PastInterviews from './pages/hr/PastInterviews';

// Interviewer Layout and Pages
import InterviewerLayout from './layouts/InterviewerLayout';
import InterviewerDashboard from './pages/interviewer/InterviewerDashboard';
import CandidateProfiles from './pages/interviewer/CandidateProfiles';
import InterviewStages from './pages/interviewer/InterviewStages';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        className="route-transition"
        key={location.pathname}
        variants={pageTransition}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <Routes location={location}>
          {/* Public Pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Candidate Module */}
          <Route path="/candidate" element={<CandidateLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Candidate />} />
            <Route path="profile" element={<CandidateProfile />} />
            <Route path="applied-jobs" element={<Candidate />} />
            <Route path="career-guidance" element={<CareerGuidance />} />
            <Route path="settings" element={<CandidateSettings />} />
          </Route>

          {/* HR Module */}
          <Route path="/hr" element={<HRLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<HRDashboard />} />
            <Route path="dashboard/jobs" element={<JobOpenings />} />
            <Route path="dashboard/interviewers" element={<InterviewerManagement />} />
            <Route path="dashboard/analytics" element={<Analytics />} />
            <Route path="dashboard/past-interviews" element={<PastInterviews />} />
          </Route>

          {/* Interviewer Module */}
          <Route element={<ProtectedRoute allowedRoles={['interviewer']} />}>
            <Route element={<InterviewerLayout />}>
              <Route path="/interviewer" element={<Navigate to="/interviewer-dashboard" replace />} />
              <Route path="/interviewer-dashboard" element={<InterviewerDashboard />} />
              <Route path="/interviewer/candidates" element={<CandidateProfiles />} />
              <Route path="/interviewer/stages" element={<InterviewStages />} />
            </Route>
          </Route>

          {/* Unknown Routes: keep this last */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  useEffect(() => {
    const updateButtonShine = (event) => {
      if (!(event.target instanceof Element)) return;

      const button = event.target.closest('button');

      if (!button || button.disabled) return;

      const bounds = button.getBoundingClientRect();

      button.style.setProperty(
        '--button-shine-x',
        `${event.clientX - bounds.left}px`
      );

      button.style.setProperty(
        '--button-shine-y',
        `${event.clientY - bounds.top}px`
      );
    };

    document.addEventListener('pointermove', updateButtonShine, true);

    return () => {
      document.removeEventListener('pointermove', updateButtonShine, true);
    };
  }, []);

  return (
    <BrowserRouter>
      <FestiveMode />
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;