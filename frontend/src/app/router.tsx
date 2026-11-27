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
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <MainPage /> },
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      { path: 'catalog', element: <CatalogPage /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'profile', element: <ProfilePage /> },
          { path: 'orders', element: <OrdersPage /> },
          {
            element: <RequireRole role="admin" />,
            children: [
              { path: 'products/new', element: <ProductEditPage /> },
              { path: 'products/:id/edit', element: <ProductEditPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
