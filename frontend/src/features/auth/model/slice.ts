// Срез авторизации: хранит данные текущей сессии.
// user  — объект пользователя (id, email, роль и т.д.), нужен для меню и guards
// token — JWT из localStorage (существование токена = «есть сессия»)

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '@entities/user';
import { getToken } from '@shared/lib/token';

interface AuthState {
  user: User | null;
  token: string | null;
}

interface LoggedInPayload {
  user: User;
  token: string;
}

// При старте приложения сразу читаем токен из localStorage:
// если он там есть, считаем, что сессия может быть восстановлена
// (подтвердит её запрос GET /auth/me в компоненте SessionInit).
const initialState: AuthState = {
  user: null,
  token: getToken(),
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Вызывается после успешного login/register: кладём юзера и токен в стор
    userLoggedIn(state, action: PayloadAction<LoggedInPayload>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    // Обновление данных юзера: после правки профиля или когда /auth/me
    // вернул актуальные данные при восстановлении сессии
    userUpdated(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    // Выход или протухший токен: сбрасываем всё в «неавторизован»
    userLoggedOut(state) {
      state.user = null;
      state.token = null;
    },
  },
});

export const { userLoggedIn, userUpdated, userLoggedOut } = authSlice.actions;

export default authSlice.reducer;
