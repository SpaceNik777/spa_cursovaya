import { Box, Container } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { Footer } from '@widgets/Footer';
import { Header } from '@widgets/Header';

// Общий каркас всех страниц: шапка сверху, контент по центру, футер снизу.
// Приём «flex + minHeight 100vh + flexGrow у main» прижимает футер
// к низу экрана, даже если контента на странице мало.
// <Outlet /> — место, куда react-router подставляет текущую страницу.
export const Layout = () => (
  <Box
    sx={{
      minHeight: '100vh',
      bgcolor: 'background.default',
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    <Header />
    <Box component="main" sx={{ flexGrow: 1, width: '100%' }}>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Outlet />
      </Container>
    </Box>
    <Footer />
  </Box>
);
