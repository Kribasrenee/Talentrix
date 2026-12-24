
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

import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';
import PastInterviews from './pages/hr/PastInterviews';
import HRLayout from './layouts/HRLayout';
import HRDashboard from './pages/hr/HRDashboard';
import JobOpenings from './pages/hr/JobOpenings';
import InterviewerManagement from './pages/hr/InterviewerManagement';
import Analytics from './pages/hr/Analytics';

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

          {/* HR Dashboard and Modules */}
          <Route path="/hr" element={<HRLayout />}>
            <Route path="dashboard" element={<HRDashboard />} />
            <Route path="dashboard/jobs" element={<JobOpenings />} />
            <Route
              path="dashboard/interviewers"
              element={<InterviewerManagement />}
            />
            <Route
              path="dashboard/analytics"
              element={<Analytics />}
            />
            <Route
  path="dashboard/past-interviews"
  element={<PastInterviews />}
/>
          </Route>

          {/* Redirect unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <FestiveMode />
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
