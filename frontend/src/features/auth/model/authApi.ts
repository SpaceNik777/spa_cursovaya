// RTK Query эндпоинты авторизации и профиля.
// mutation — запросы, изменяющие данные (POST/PUT);
// query    — запросы чтения (GET), их ответы кешируются.

import { baseApi } from '@shared/api/baseApi';
import type { User } from '@entities/user';

// Что возвращает сервер при входе/регистрации: токен + данные юзера
export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface UpdateProfileRequest {
  email: string;
  username: string;
  firstName: string;
  lastName: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // POST /auth/login — сервер проверяет пару email+пароль
    login: build.mutation<AuthResponse, LoginRequest>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    // POST /auth/register — создание нового клиента (роль client)
    register: build.mutation<AuthResponse, RegisterRequest>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    // GET /auth/me — «кто я?»: по Bearer-токену сервер возвращает юзера.
    // Используется при восстановлении сессии (SessionInit).
    // providesTags: помечаем кеш меткой 'Auth' — потом другие запросы
    // смогут её инвалидировать и заставить /auth/me перезапуститься.
    getMe: build.query<User, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
    // PUT /auth/me — сохранение правок профиля.
    // invalidatesTags: сбрасываем метку 'Auth', чтобы кеш /auth/me
    // считался устаревшим и при следующем обращении перезапросился.
    updateMe: build.mutation<User, UpdateProfileRequest>({
      query: (body) => ({ url: '/auth/me', method: 'PUT', body }),
      invalidatesTags: ['Auth'],
    }),
  }),
});

// Автосгенерированные хуки: useLoginMutation и т.д.
// Соглашение RTK Query: use + ИмяЭндпоинта + Mutation/Query
export const {
  useLoginMutation,
  useRegisterMutation,
  useGetMeQuery,
  useUpdateMeMutation,
} = authApi;
