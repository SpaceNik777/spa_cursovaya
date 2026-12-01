// Обратный guard: на /login и /register авторизованному пользователю
// делать нечего — сразу перекидываем на главную. Для гостей рендерим
// вложенный маршрут (форму входа/регистрации).

import { Navigate, Outlet } from 'react-router-dom';
import { getToken } from '@shared/lib/token';

export const GuestOnly = () => {
  if (getToken()) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
};
