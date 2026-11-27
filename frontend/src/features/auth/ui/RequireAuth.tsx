import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '@shared/lib/redux';
import { getToken } from '@shared/lib/token';

export const RequireAuth = () => {
  const location = useLocation();
  const token = getToken();
  const user = useAppSelector((state) => state.auth.user);

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!user) {
    return <div>Загрузка...</div>;
  }

  return <Outlet />;
};
