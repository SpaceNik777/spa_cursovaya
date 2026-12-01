import { Box, Container, Grid, Typography } from '@mui/material';
import { CheckCircleOutline } from '@mui/icons-material';
import type { ReactNode } from 'react';

// Раскладка страниц входа и регистрации (по мотивам шаблона MUI Sign-in side).
// Слева — форма (children), справа — брендированная градиентная панель
// с преимуществами сервиса. На узких экранах панель скрывается,
// остаётся только форма по центру.

const highlights = [
  'Каталог с фильтрами и сортировкой',
  'Заказ в один клик',
  'История заказов и личный кабинет',
];

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
}

export const AuthLayout = ({ title, children }: AuthLayoutProps) => (
  <Container maxWidth="lg">
    <Grid
      container
      spacing={{ xs: 0, md: 6 }}
      sx={{ minHeight: { md: '70vh' }, alignItems: 'center' }}
    >
      <Grid
        size={{ xs: 12, md: 5 }}
        sx={{ mx: { xs: 'auto' }, maxWidth: { xs: 460 } }}
      >
        {children}
      </Grid>
      <Grid
        size={{ xs: 12, md: 7 }}
        sx={{ display: { xs: 'none', md: 'block' } }}
      >
        <Box
          sx={{
            borderRadius: 4,
            height: '100%',
            minHeight: 480,
            p: 6,
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            background:
              'linear-gradient(150deg, #1a73e8 0%, #1557b0 55%, #0d3d8c 100%)',
          }}
        >
          <Typography variant="h3" fontWeight={700} gutterBottom>
            E-Shop
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, mb: 4 }}>
            {title}
          </Typography>
          {highlights.map((item) => (
            <Box
              key={item}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}
            >
              <CheckCircleOutline />
              <Typography variant="body1">{item}</Typography>
            </Box>
          ))}
        </Box>
      </Grid>
    </Grid>
  </Container>
);
