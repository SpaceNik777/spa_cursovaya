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
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AuthLayout } from '@widgets/AuthLayout';
import { useRegisterMutation, userLoggedIn } from '@features/auth';
import { setToken } from '@shared/lib/token';
import { useAppDispatch } from '@shared/lib/redux';
import { getErrorMessage } from '@shared/lib/errors';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormState {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const initialForm: FormState = {
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export const RegisterPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [doRegister, { isLoading }] = useRegisterMutation();
  const [form, setForm] = useState<FormState>(initialForm);
  const [formError, setFormError] = useState('');

  const handleChange =
    (field: keyof FormState) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };

  // Валидация идёт по цепочке: обязательные поля → формат email →
  // длина пароля → совпадение паролей. Первая же ошибка прерывает
  // отправку и показывается в Alert. Только после этого — запрос.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.username.trim()
    ) {
      setFormError('Заполните имя, фамилию и имя пользователя');
      return;
    }
    if (!emailPattern.test(form.email)) {
      setFormError('Введите корректный email');
      return;
    }
    if (form.password.length < 6) {
      setFormError('Пароль должен быть не короче 6 символов');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setFormError('Пароли не совпадают');
      return;
    }
    try {
      const result = await doRegister({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      }).unwrap();
      setToken(result.token);
      dispatch(userLoggedIn({ user: result.user, token: result.token }));
      navigate('/', { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <AuthLayout title="Создайте аккаунт — заказы, история и профиль в одном месте">
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Регистрация
        </Typography>
        {formError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {formError}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Имя"
            value={form.firstName}
            onChange={handleChange('firstName')}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Фамилия"
            value={form.lastName}
            onChange={handleChange('lastName')}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Имя пользователя"
            value={form.username}
            onChange={handleChange('username')}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Email"
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Пароль"
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            fullWidth
            margin="normal"
            required
            helperText="Минимум 6 символов"
          />
          <TextField
            label="Повторите пароль"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange('confirmPassword')}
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
            {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
          </Button>
        </Box>
        <Typography variant="body2" sx={{ mt: 2 }}>
          Уже есть аккаунт?{' '}
          <Link component={RouterLink} to="/login">
            Войдите
          </Link>
        </Typography>
      </Paper>
    </AuthLayout>
  );
};
