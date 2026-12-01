import { AppBar, Box, Button, Chip, Toolbar, Typography } from '@mui/material';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { userLoggedOut } from '@features/auth';
import { baseApi } from '@shared/api/baseApi';
import { useAppDispatch, useAppSelector } from '@shared/lib/redux';
import { removeToken } from '@shared/lib/token';

interface NavItem {
  to: string;
  label: string;
}

const exactMatchPaths = new Set(['/']);

// Верхняя синяя панель (MUI AppBar): логотип, меню и блок сессии.
// Меню собирается динамически: пункты «Заказы/Профиль» появляются
// только у авторизованных, «Управление товарами» — только у админа.

export const Header = () => {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Выход: три шага.
  // 1) removeToken — удаляем JWT из localStorage (при F5 сессия не вернётся)
  // 2) userLoggedOut — чистим Redux (шапка и guards сразу «забывают» юзера)
  // 3) resetApiState — сбрасываем ВЕСЬ кеш RTK Query: без этого от прошлой
  //    сессии остались бы закешированные заказы и данные /auth/me
  const handleLogout = () => {
    removeToken();
    dispatch(userLoggedOut());
    dispatch(baseApi.util.resetApiState());
    navigate('/login');
  };

  // Активный пункт меню: точное совпадение для '/', префикс — для остальных
  const isActive = (to: string) =>
    exactMatchPaths.has(to) ? pathname === to : pathname.startsWith(to);

  // Список пунктов меню зависит от того, кто смотрит: массив собирается
  // из условий — базовые пункты есть у всех, заказы/профиль у вошедших,
  // управление товарами только у роли admin.
  const navItems: NavItem[] = [
    { to: '/', label: 'Главная' },
    { to: '/catalog', label: 'Каталог' },
    ...(user
      ? ([
          { to: '/orders', label: 'Заказы' },
          { to: '/profile', label: 'Профиль' },
          ...(user.role === 'admin'
            ? [{ to: '/products/new', label: 'Управление товарами' }]
            : []),
        ] as NavItem[])
      : []),
  ];

  return (
    <AppBar position="static">
      <Toolbar sx={{ gap: 2 }}>
        <Typography
          variant="h6"
          component={RouterLink}
          to="/"
          sx={{ textDecoration: 'none', color: 'inherit' }}
        >
          E-Shop
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {navItems.map((item) => (
            <Button
              key={item.to}
              color="inherit"
              component={RouterLink}
              to={item.to}
              sx={{
                fontWeight: isActive(item.to) ? 700 : 400,
                borderBottom: isActive(item.to) ? 2 : 0,
                borderRadius: 0,
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
          {user ? (
            <>
              <Chip
                label={user.role === 'admin' ? 'Администратор' : 'Клиент'}
                size="small"
                color={user.role === 'admin' ? 'warning' : 'default'}
              />
              <Typography variant="body2">{user.email}</Typography>
              <Button color="inherit" onClick={handleLogout}>
                Выйти
              </Button>
            </>
          ) : (
            <>
              <Button color="inherit" component={RouterLink} to="/login">
                Войти
              </Button>
              <Button color="inherit" component={RouterLink} to="/register">
                Регистрация
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};
