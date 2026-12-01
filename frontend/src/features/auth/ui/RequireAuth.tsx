// GUARD №1: защита маршрутов, требующих входа.
// Обёрнут в него маршрут рендерит детей (Outlet) только если есть сессия.
// Иначе — редирект на /login, а путь запоминается в state.from,
// чтобы после успешного входа вернуться обратно на эту же страницу.

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '@shared/lib/redux';
import { getToken } from '@shared/lib/token';

export const RequireAuth = () => {
  // Текущий путь, например '/orders' — уйдёт в LoginPage как state.from
  const location = useLocation();
  // Токен — признак «была сессия». Читаем напрямую из localStorage:
  // после выхода он удаляется мгновенно, без ожидания ре-рендера стора.
  const token = getToken();
  // Пользователь появляется в сторе после подтверждения сессии (/auth/me)
  const user = useAppSelector((state) => state.auth.user);

  if (!token) {
    // Нет токена — неавторизован. replace=true заменяет /login в истории,
    // чтобы кнопка «назад» не возвращала на защищённую страницу.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!user) {
    // Токен есть, но /auth/me ещё не ответил — показываем экран загрузки
    return <div>Загрузка...</div>;
  }

  // Всё в порядке: рендерим вложенный маршрут (children через Outlet)
  return <Outlet />;
};
