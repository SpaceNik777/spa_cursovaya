// Восстановление сессии при загрузке страницы.
// Компонент сам ничего не рисует (return null) — только логика:
//  1) Если в localStorage есть токен — отправляем GET /auth/me.
//  2) Сервер ответил 200  -> кладём пользователя в Redux (userUpdated),
//     теперь guards и меню знают роль.
//  3) Сервер ответил 401 (токен просрочен/подделан) -> разлогиниваемся
//     и сбрасываем весь кеш RTK Query (resetApiState), чтобы от прошлой
//     сессии не осталось ни одного ответа (это защита от бага, когда
//     после смены пользователя показывались чужие данные).

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@shared/lib/redux';
import { getToken, removeToken } from '@shared/lib/token';
import { baseApi } from '@shared/api/baseApi';
import { userLoggedOut, userUpdated } from '../model/slice';
import { useGetMeQuery } from '../model/authApi';

export const SessionInit = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  // Есть ли токен: если нет — запрос пропускаем (skip)
  const hasToken = Boolean(getToken());
  // skip=true → RTK Query вообще не отправляет запрос
  const { data, error } = useGetMeQuery(undefined, { skip: !hasToken });

  useEffect(() => {
    if (!hasToken) {
      return;
    }
    if (data) {
      // Сервер подтвердил сессию: если в сторе юзер другой (или пустой) —
      // сохраняем ответ. Так после F5 роль и имя снова оказываются в сторе.
      if (!user || user.id !== data.id) {
        dispatch(userUpdated(data));
      }
    } else if (error) {
      // Токен не подошёл — выходим и чистим кеш
      removeToken();
      dispatch(userLoggedOut());
      dispatch(baseApi.util.resetApiState());
    }
  }, [data, error, hasToken, user, dispatch]);

  return null;
};
