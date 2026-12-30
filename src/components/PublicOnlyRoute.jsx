import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Loading } from './ui';

const PublicOnlyRoute = () => {
  const { status } = useAuth();
  const location = useLocation();
  const from = location.state?.from;
  const fromPath = from?.pathname;
  const destination = fromPath && !['/', '/login', '/register'].includes(fromPath)
    ? `${fromPath}${from?.search || ''}${from?.hash || ''}`
    : '/dashboard';

  if (status === 'loading') return <Loading />;
  return status === 'signedIn' ? <Navigate to={destination} replace /> : <Outlet />;
};

export default PublicOnlyRoute;
