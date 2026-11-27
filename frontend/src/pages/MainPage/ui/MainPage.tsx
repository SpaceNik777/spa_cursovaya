import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export const MainPage = () => (
  <Box sx={{ textAlign: 'center', py: 8 }}>
    <Typography variant="h3" gutterBottom>
      Интернет-магазин
    </Typography>
    <Typography variant="h6" color="text.secondary" paragraph>
      Каталог товаров, заказы и личный кабинет
    </Typography>
    <Button
      variant="contained"
      size="large"
      component={RouterLink}
      to="/catalog"
    >
      Перейти в каталог
    </Button>
  </Box>
);
