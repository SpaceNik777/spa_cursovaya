import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { SessionInit } from '@features/auth';
import { router } from './router';
import { store } from './store';

export const App = () => (
  <Provider store={store}>
    <SessionInit />
    <RouterProvider router={router} />
  </Provider>
);
