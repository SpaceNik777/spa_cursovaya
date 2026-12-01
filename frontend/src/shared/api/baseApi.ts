// ЯДРО API-СЛОЯ (RTK Query).
// createApi создаёт единственный «клиент API», от которого все остальные
// срезы (authApi, productApi, orderApi) наследуют эндпоинты через injectEndpoints.
//
// Как это работает:
// 1) fetchBaseQuery — тонкая обёртка над fetch. Мы задаём базовый URL,
//    и каждый эндпоинт дописывает свой путь ('/products', '/orders' и т.д.).
// 2) prepareHeaders вызывается ПЕРЕД каждым запросом: если в localStorage
//    лежит токен — добавляем заголовок Authorization: Bearer <токен>.
//    По нему mock-сервер понимает, кто делает запрос и какая у него роль.
// 3) tagTypes — «метки» кеша. Когда мутация меняет данные, мы инвалидируем
//    (сбрасываем) метку, и RTK Query автоматически перезапрашивает связанные
//    списки. Например: после создания товара сбрасывается тег 'Product'
//    и список в каталоге обновляется без ручного refresh.

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_BASE_URL } from '../config';
import { getToken } from '../lib/token';

export const baseApi = createApi({
  // Имя среза в Redux-сторе, где RTK Query хранит кеш ответов
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers) => {
      const token = getToken();
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Auth', 'Product', 'Order'],
  // Эндпоинты добавляются в дочерних срезах (authApi, productApi, orderApi),
  // поэтому здесь список пуст — это базовый «шаблон».
  endpoints: () => ({}),
});
