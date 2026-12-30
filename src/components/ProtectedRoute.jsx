import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Loading } from './ui';

/** Signed-in pages: wait while a saved session is restored, otherwise send people to log in. */
const ProtectedRoute = () => {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Loading label="Signing you in…" />;
  if (status !== 'signedIn') return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
};

export default ProtectedRoute;
