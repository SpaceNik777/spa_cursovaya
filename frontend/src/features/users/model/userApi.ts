// Справочник пользователей. Нужен админу на странице «Все заказы»,
// чтобы показать email владельца рядом с каждым заказом
// (в заказе с сервера приходит только userId).

import { baseApi } from '@shared/api/baseApi';
import type { User } from '@entities/user';

export const userApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // GET /users — список всех пользователей (без паролей)
    getUsers: build.query<User[], void>({
      query: () => '/users',
    }),
  }),
});

export const { useGetUsersQuery } = userApi;
