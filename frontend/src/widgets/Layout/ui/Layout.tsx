import { Box, Container } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { Footer } from '@widgets/Footer';
import { Header } from '@widgets/Header';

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
