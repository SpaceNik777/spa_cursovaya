// Redux-стор всего приложения.
// Здесь два среза:
//  1) api    — кеш RTK Query (ответы сервера, статусы загрузки)
//  2) auth   — данные текущей сессии: кто вошёл (user) и его токен

import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '@shared/api/baseApi';
import { authReducer } from '@features/auth';

export const store = configureStore({
  reducer: {
    // Ключ совпадает с reducerPath из baseApi — так RTK Query находит свой срез
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
  },
  // getDefaultMiddleware — стандартный набор (включая thunk).
  // concat подключает middleware RTK Query: он отвечает за кеш,
  // отмену запросов и автоматический рефетч по тегам.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

// Типы для типизированных хуков useAppSelector/useAppDispatch (shared/lib/redux)
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
