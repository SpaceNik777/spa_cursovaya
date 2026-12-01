import {
  Alert,
  Box,
  Button,
  Link,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useState, type FormEvent } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '@widgets/AuthLayout';
import { useLoginMutation, userLoggedIn } from '@features/auth';
import { setToken } from '@shared/lib/token';
import { useAppDispatch } from '@shared/lib/redux';
import { getErrorMessage } from '@shared/lib/errors';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [doLogin, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  // Куда вернуться после входа: RequireAuth кладёт путь в state.from
  // при редиректе на /login. Если пришли сами — на главную.
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  // Отправка формы: сначала локальная валидация, затем запрос на сервер.
  // .unwrap() превращает ошибку RTK Query в обычное исключение,
  // чтобы поймать её через try/catch и показать в Alert.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    if (!emailPattern.test(email) || password.length < 1) {
      setFormError('Введите корректный email и пароль');
      return;
    }
    try {
      const result = await doLogin({ email, password }).unwrap();
      // Успех: сохраняем токен в localStorage (переживёт перезагрузку),
      // кладём пользователя в Redux (меню и guards узнают роль)
      // и возвращаемся на страницу, с которой нас перебросило на вход.
      setToken(result.token);
      dispatch(userLoggedIn({ user: result.user, token: result.token }));
      navigate(from, { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <AuthLayout title="Войдите, чтобы заказывать товары и следить за своими покупками">
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Вход
        </Typography>
        {formError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {formError}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            margin="normal"
            required
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isLoading}
            sx={{ mt: 2, py: 1.2 }}
          >
            {isLoading ? 'Вход...' : 'Войти'}
          </Button>
        </Box>
        <Typography variant="body2" sx={{ mt: 2 }}>
          Нет аккаунта?{' '}
          <Link component={RouterLink} to="/register">
            Зарегистрируйтесь
          </Link>
        </Typography>
      </Paper>
    </AuthLayout>
  );
};
