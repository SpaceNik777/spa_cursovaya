import { Navigate, Outlet } from 'react-router-dom';
import { getToken } from '@shared/lib/token';

export const GuestOnly = () => {
  if (getToken()) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
};
