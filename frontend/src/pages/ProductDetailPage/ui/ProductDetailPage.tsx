import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { useGetProductQuery } from '@features/products';
import { useCreateOrderMutation } from '@features/orders';
import { useAppSelector } from '@shared/lib/redux';
import { getErrorMessage } from '@shared/lib/errors';
import { formatDate, formatPrice } from '@shared/lib/format';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector((state) => state.auth.user);
  const { data: product, isLoading, error } = useGetProductQuery(id ?? '');
  const [createOrder, { isLoading: isOrdering }] = useCreateOrderMutation();
  const [quantity, setQuantity] = useState(1);
  const [orderError, setOrderError] = useState('');
  const [success, setSuccess] = useState('');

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

  const handleOrder = async () => {
    setOrderError('');
    setSuccess('');
    try {
      await createOrder({
        items: [{ productId: product.id, quantity }],
      }).unwrap();
      setSuccess('Заказ оформлен, товар забронирован за вами');
    } catch (err) {
      setOrderError(getErrorMessage(err));
    }
  };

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
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Добавлен: {formatDate(product.createdAt)}
      </Typography>

      {user ? (
        <Box sx={{ maxWidth: 360 }}>
          {orderError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {orderError}
            </Alert>
          )}
          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}
          {product.stock > 0 && (
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField
                label="Количество"
                type="number"
                size="small"
                value={quantity}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setQuantity(
                    Math.min(Math.max(1, Math.floor(value || 1)), product.stock)
                  );
                }}
                inputProps={{ min: 1, max: product.stock }}
                sx={{ width: 140 }}
              />
              <Button
                variant="contained"
                onClick={handleOrder}
                disabled={
                  isOrdering || quantity < 1 || quantity > product.stock
                }
              >
                {isOrdering ? 'Оформление...' : 'Оформить заказ'}
              </Button>
            </Box>
          )}
        </Box>
      ) : (
        <Button
          variant="contained"
          component={RouterLink}
          to="/login"
          state={{ from: location.pathname }}
        >
          Войдите, чтобы заказать
        </Button>
      )}
    </Paper>
  );
};
