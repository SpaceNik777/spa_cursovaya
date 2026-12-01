// GUARD №2: защита по роли.
// Проп role — какая роль допускается ('admin' для админ-маршрутов).
// Роль берём из Redux: её записал SessionInit после ответа сервера,
// поэтому подделать её на клиенте бессмысленно — сервер всё равно
// проверяет роль по токену на каждый запрос.

import { Navigate, Outlet } from 'react-router-dom';
import type { Role } from '@entities/user';
import { useAppSelector } from '@shared/lib/redux';

interface RequireRoleProps {
  role: Role;
}

export const RequireRole = ({ role }: RequireRoleProps) => {
  const user = useAppSelector((state) => state.auth.user);

  // Роль не совпала (клиент зашёл на админ-маршрут) — на главную
  if (user?.role !== role) {
    return <Navigate to="/" replace />;
  }

  // Роль подошла — показываем вложенный маршрут
  return <Outlet />;
};
