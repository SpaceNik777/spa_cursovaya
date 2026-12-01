// Корневой компонент: собирает всех провайдеров в правильном порядке.
// Порядок важен: SessionInit использует Redux (должен быть внутри Provider),
// RouterProvider рендерит страницы, которым нужна тема и стор.

import { CssBaseline, ThemeProvider } from '@mui/material';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { SessionInit } from '@features/auth';
import { theme } from '@shared/ui';
import { router } from './router';
import { store } from './store';

export const App = () => (
  // Подключаем Redux-стор ко всему дереву компонентов
  <Provider store={store}>
    {/* Подключаем кастомную тему MUI (цвета, шрифт, скругления) */}
    <ThemeProvider theme={theme}>
      {/* CssBaseline нормализует стили (как CSS-reset из Material Design) */}
      <CssBaseline />
      {/* Восстанавливает сессию по токену из localStorage при загрузке страницы */}
      <SessionInit />
      {/* Все маршруты приложения (см. router.tsx) */}
      <RouterProvider router={router} />
    </ThemeProvider>
  </Provider>
);
