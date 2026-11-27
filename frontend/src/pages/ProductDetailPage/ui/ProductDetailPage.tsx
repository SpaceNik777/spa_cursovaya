import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { useGetProductQuery } from '@features/products';
import { formatDate, formatPrice } from '@shared/lib/format';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: product, isLoading, error } = useGetProductQuery(id ?? '');

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !product) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Товар не найден
        </Typography>
        <Button variant="contained" component={RouterLink} to="/catalog">
          В каталог
        </Button>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 4 }}>
      <Button
        variant="text"
        onClick={() => navigate('/catalog')}
        sx={{ mb: 2 }}
      >
        ← В каталог
      </Button>
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <Chip label={product.category} color="primary" variant="outlined" />
        <Chip
          label={
            product.stock > 0 ? `В наличии: ${product.stock}` : 'Нет в наличии'
          }
          color={product.stock > 0 ? 'success' : 'default'}
        />
      </Box>
      <Typography variant="h4" gutterBottom>
        {product.name}
      </Typography>
      <Typography variant="h5" color="primary" gutterBottom>
        {formatPrice(product.price)}
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        {product.description}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Добавлен: {formatDate(product.createdAt)}
      </Typography>
    </Paper>
  );
};
