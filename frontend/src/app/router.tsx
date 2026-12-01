// Таблица маршрутов приложения (react-router-dom v7, data-router API).
//
// Структура: один общий Layout (шапка + контент + футер), внутри — страницы.
// Защита реализована «вложенными» guard-компонентами: они рендерят детей
// только при выполнении условия, иначе делают редирект (см. features/auth/ui).
//
// Схема доступа:
//   / , /catalog, /products/:id     — доступны всем (гостям тоже)
//   /login, /register               — только гостям (GuestOnly)
//   /profile, /orders               — только авторизованным (RequireAuth)
//   /products/new, /products/:id/edit — только админу (RequireRole)
//   * (любой неизвестный путь)      — страница 404

import { createBrowserRouter } from 'react-router-dom';
import { GuestOnly, RequireAuth, RequireRole } from '@features/auth';
import { CatalogPage } from '@pages/CatalogPage';
import { LoginPage } from '@pages/LoginPage';
import { MainPage } from '@pages/MainPage';
import { NotFoundPage } from '@pages/NotFoundPage';
import { OrdersPage } from '@pages/OrdersPage';
import { ProductDetailPage } from '@pages/ProductDetailPage';
import { ProductEditPage } from '@pages/ProductEditPage';
import { ProfilePage } from '@pages/ProfilePage';
import { RegisterPage } from '@pages/RegisterPage';
import { Layout } from '@widgets/Layout';

export const router = createBrowserRouter([
  {
    path: '/', // корневой маршрут
    element: <Layout />, // общий каркас со шапкой; Outlet внутри покажет страницы
    children: [
      { index: true, element: <MainPage /> }, // главная — путь '/'
      {
        // Формы входа/регистрации: только гостям.
        // Авторизованного GuestOnly отправляет на главную.
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      // Публичная часть магазина
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'products/:id', element: <ProductDetailPage /> }, // :id — параметр из URL
      {
        // Закрытая часть: без входа RequireAuth перебросит на /login
        element: <RequireAuth />,
        children: [
          { path: 'profile', element: <ProfilePage /> },
          { path: 'orders', element: <OrdersPage /> },
          {
            // Внутри авторизованной зоны — ещё и проверка роли.
            // Клиент, открывший /products/new, улетит на главную.
            element: <RequireRole role="admin" />,
            children: [
              { path: 'products/new', element: <ProductEditPage /> },
              { path: 'products/:id/edit', element: <ProductEditPage /> },
            ],
          },
        ],
      },
      // '*' — anything else: несуществующий путь → 404
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
