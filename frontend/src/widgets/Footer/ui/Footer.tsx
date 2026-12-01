import { Box, Container, Divider, Grid, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

// Футер сайта: тёмный блок в самом низу страницы.
// Внутри три колонки (MUI Grid): описание, ссылки-разделы, технологии.
export const Footer = () => (
  <Box
    component="footer"
    sx={{ bgcolor: '#1c2333', color: '#b0b8c9', mt: 'auto', pt: 5, pb: 3 }}
  >
    <Container maxWidth="lg">
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, sm: 5 }}>
          <Typography variant="h6" color="white" gutterBottom>
            E-Shop
          </Typography>
          <Typography variant="body2">
            Учебный интернет-магазин: каталог товаров с фильтрами, заказы в один
            клик и личный кабинет.
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Typography variant="h6" color="white" gutterBottom>
            Разделы
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Link
              component={RouterLink}
              to="/catalog"
              color="inherit"
              underline="hover"
            >
              Каталог
            </Link>
            <Link
              component={RouterLink}
              to="/orders"
              color="inherit"
              underline="hover"
            >
              Заказы
            </Link>
            <Link
              component={RouterLink}
              to="/profile"
              color="inherit"
              underline="hover"
            >
              Профиль
            </Link>
          </Box>
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <Typography variant="h6" color="white" gutterBottom>
            Технологии
          </Typography>
          <Typography variant="body2">
            React 18, TypeScript, Webpack, RTK Query, Material UI
          </Typography>
        </Grid>
      </Grid>
      <Divider sx={{ my: 3, borderColor: 'rgba(255,255,255,0.12)' }} />
      <Typography variant="caption" display="block" textAlign="center">
        E-Shop — курсовая работа, {new Date().getFullYear()}
      </Typography>
    </Container>
  </Box>
);
