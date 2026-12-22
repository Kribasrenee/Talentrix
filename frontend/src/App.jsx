
import { AnimatePresence, motion } from 'framer-motion';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom';

import { pageTransition } from './animations';

import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';
import Candidate from './pages/candidate/Candidate';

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
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
<Route path="/applied-jobs" element={<Candidate />} />
          {/* Candidate Dashboard */}
          <Route
            path="/candidate-dashboard"
            element={<Candidate />}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
