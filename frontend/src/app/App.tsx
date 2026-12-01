import { CssBaseline, ThemeProvider } from '@mui/material';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { SessionInit } from '@features/auth';
import { theme } from '@shared/ui';
import { router } from './router';
import { store } from './store';

export const App = () => (
  <Provider store={store}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SessionInit />
      <RouterProvider router={router} />
    </ThemeProvider>
  </Provider>
);
