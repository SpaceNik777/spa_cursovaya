import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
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
import {
  useGetProductQuery,
  useDeleteProductMutation,
} from '@features/products';
import { useCreateOrderMutation } from '@features/orders';
import { useAppSelector } from '@shared/lib/redux';
import { getErrorMessage } from '@shared/lib/errors';
import { formatDate, formatPrice } from '@shared/lib/format';

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'admin';
  const { data: product, isLoading, error } = useGetProductQuery(id ?? '');
  const [createOrder, { isLoading: isOrdering }] = useCreateOrderMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [quantity, setQuantity] = useState(1);
  const [orderError, setOrderError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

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

  const handleDelete = async () => {
    setConfirmOpen(false);
    try {
      await deleteProduct(product.id).unwrap();
      navigate('/catalog');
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

      {isAdmin && (
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Button
            variant="outlined"
            component={RouterLink}
            to={`/products/${product.id}/edit`}
          >
            Редактировать
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={() => setConfirmOpen(true)}
            disabled={isDeleting}
          >
            Удалить товар
          </Button>
        </Box>
      )}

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

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Удалить товар?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Товар «{product.name}» будет удалён безвозвратно.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Отмена</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};
