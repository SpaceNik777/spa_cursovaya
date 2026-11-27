import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export const NotFoundPage = () => (
  <Box sx={{ textAlign: 'center', py: 8 }}>
    <Typography variant="h1" color="primary">
      404
    </Typography>
    <Typography variant="h6" color="text.secondary" paragraph>
      Страница не найдена
    </Typography>
    <Button variant="contained" component={RouterLink} to="/">
      На главную
    </Button>
  </Box>
);
