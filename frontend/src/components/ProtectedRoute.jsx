import { Navigate, Outlet, useLocation } from 'react-router-dom';

const ROLE_HOME = {
  hr: '/hr/dashboard',
  candidate: '/candidate/dashboard',
  interviewer: '/interviewer-dashboard',
};

function readStoredUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const location = useLocation();
  const token = localStorage.getItem('access_token');
  const user = readStoredUser();

  if (!token || !user || !user.role) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallback = ROLE_HOME[user.role] || '/login';
    return <Navigate to={fallback} replace />;
  }

  return children || <Outlet />;
}
