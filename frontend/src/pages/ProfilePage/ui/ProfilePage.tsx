import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState, type FormEvent } from 'react';
import { userUpdated, useUpdateMeMutation } from '@features/auth';
import { useAppDispatch, useAppSelector } from '@shared/lib/redux';
import { getErrorMessage } from '@shared/lib/errors';

interface ProfileForm {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
}

// ЛИЧНЫЙ КАБИНЕТ: просмотр и редактирование своих данных.
// Данные формы синхронизируются с Redux (там живёт текущий юзер),
// а сохранение отправляет PUT /auth/me и обновляет юзера в сторе.
export const ProfilePage = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [updateMe, { isLoading }] = useUpdateMeMutation();
  const [form, setForm] = useState<ProfileForm>({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
  });
  const [success, setSuccess] = useState('');
  const [formError, setFormError] = useState('');

  // Заполняем форму данными юзера из стора. useEffect нужен, потому что
  // в момент первого рендера user может ещё грузиться (/auth/me).
  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
      });
    }
  }, [user]);

  if (!user) {
    return null;
  }

  const handleChange =
    (field: keyof ProfileForm) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
      setSuccess('');
    };

  // Сохранение: отправляем форму на сервер, ответ (обновлённого юзера)
  // сразу кладём в Redux — шапка и чип роли обновятся мгновенно.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    setSuccess('');
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setFormError('Имя и фамилия обязательны');
      return;
    }
    try {
      const updated = await updateMe({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
      }).unwrap();
      dispatch(userUpdated(updated));
      setSuccess('Профиль обновлён');
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto' }}>
      <Paper sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Typography variant="h5">Личный кабинет</Typography>
          <Chip
            label={user.role === 'admin' ? 'Администратор' : 'Клиент'}
            color={user.role === 'admin' ? 'warning' : 'default'}
            size="small"
          />
        </Box>
        {formError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {formError}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Имя"
                value={form.firstName}
                onChange={handleChange('firstName')}
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Фамилия"
                value={form.lastName}
                onChange={handleChange('lastName')}
                fullWidth
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Имя пользователя"
                value={form.username}
                onChange={handleChange('username')}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                fullWidth
              />
            </Grid>
          </Grid>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading}
            sx={{ mt: 3 }}
          >
            {isLoading ? 'Сохранение...' : 'Сохранить изменения'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};
