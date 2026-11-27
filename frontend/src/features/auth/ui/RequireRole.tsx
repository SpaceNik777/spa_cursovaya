import { Navigate, Outlet } from 'react-router-dom';
import type { Role } from '@entities/user';
import { useAppSelector } from '@shared/lib/redux';

interface RequireRoleProps {
  role: Role;
}

export const RequireRole = ({ role }: RequireRoleProps) => {
  const user = useAppSelector((state) => state.auth.user);

  if (user?.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
