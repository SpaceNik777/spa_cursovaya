import { Box, Container } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { Header } from '@widgets/Header';

export const Layout = () => (
  <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
    <Header />
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Outlet />
    </Container>
  </Box>
);
