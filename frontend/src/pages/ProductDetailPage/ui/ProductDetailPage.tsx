import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  Link,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useState } from 'react';
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { ProductImage } from '@entities/product';
import {
  useGetProductQuery,
  useDeleteProductMutation,
} from '@features/products';
import { useCreateOrderMutation } from '@features/orders';
import { useAppSelector } from '@shared/lib/redux';
import { getErrorMessage } from '@shared/lib/errors';
import { formatDate, formatPrice } from '@shared/lib/format';
import { FeedbackSnackbar, type Feedback } from '@shared/ui';

export const ProductDetailPage = () => {
  // id берём из URL: маршрут объявлен как 'products/:id'
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'admin';
  const { data: product, isLoading, error } = useGetProductQuery(id ?? '');
  const [createOrder, { isLoading: isOrdering }] = useCreateOrderMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [quantity, setQuantity] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  if (isLoading) {
    return null;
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

  // Оформление заказа с выбранным количеством: отправляем массив позиций
  // (сервер проверит остатки; при нехватке вернёт ошибку — покажем в снекбаре).
  // После успешной мутации RTK Query сам обновит списки заказов и остатков.
  const handleOrder = async () => {
    try {
      await createOrder({
        items: [{ productId: product.id, quantity }],
      }).unwrap();
      setFeedback({
        message: 'Заказ оформлен, товар забронирован за вами',
        severity: 'success',
      });
    } catch (err) {
      setFeedback({ message: getErrorMessage(err), severity: 'error' });
    }
  };

  // Удаление товара (кнопка видна только админу): сначала Dialog
  // с подтверждением, после ответа сервера — уход на каталог.
  const handleDelete = async () => {
    setConfirmOpen(false);
    try {
      await deleteProduct(product.id).unwrap();
      navigate('/catalog');
    } catch (err) {
      setFeedback({ message: getErrorMessage(err), severity: 'error' });
    }
  };

  return (
    <Box>
      <Breadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        sx={{ mb: 2 }}
      >
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Главная
        </Link>
        <Link
          component={RouterLink}
          to="/catalog"
          underline="hover"
          color="inherit"
        >
          Каталог
        </Link>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Box sx={{ borderRadius: 4, overflow: 'hidden' }}>
            <ProductImage product={product} height={380} />
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            <Chip label={product.category} color="primary" variant="outlined" />
            <Chip
              label={
                product.stock > 0
                  ? `В наличии: ${product.stock}`
                  : 'Нет в наличии'
              }
              color={product.stock > 0 ? 'success' : 'default'}
            />
          </Box>
          <Typography variant="h4" component="h1" gutterBottom>
            {product.name}
          </Typography>
          <Typography
            variant="h3"
            color="primary.main"
            fontWeight={700}
            gutterBottom
          >
            {formatPrice(product.price)}
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            {product.description}
          </Typography>
          <Divider sx={{ my: 2 }} />

          {isAdmin && (
            <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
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
            product.stock > 0 ? (
              <Paper variant="outlined" sx={{ p: 3 }}>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}
                >
                  <Button
                    variant="outlined"
                    sx={{ minWidth: 0, p: 0.5 }}
                    onClick={() =>
                      setQuantity((value) => Math.max(1, value - 1))
                    }
                    disabled={quantity <= 1}
                  >
                    <RemoveIcon fontSize="small" />
                  </Button>
                  <TextField
                    value={quantity}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (
                        Number.isInteger(value) &&
                        value >= 1 &&
                        value <= product.stock
                      ) {
                        setQuantity(value);
                      }
                    }}
                    inputProps={{ style: { textAlign: 'center' } }}
                    sx={{ width: 80 }}
                  />
                  <Button
                    variant="outlined"
                    sx={{ minWidth: 0, p: 0.5 }}
                    onClick={() =>
                      setQuantity((value) => Math.min(product.stock, value + 1))
                    }
                    disabled={quantity >= product.stock}
                  >
                    <AddIcon fontSize="small" />
                  </Button>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    mb: 2,
                  }}
                >
                  <Typography variant="body1">Итого:</Typography>
                  <Typography variant="h6" fontWeight={700}>
                    {formatPrice(product.price * quantity)}
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={handleOrder}
                  disabled={
                    isOrdering || quantity < 1 || quantity > product.stock
                  }
                >
                  {isOrdering ? 'Оформление...' : 'Оформить заказ'}
                </Button>
              </Paper>
            ) : (
              <Alert severity="info">Товара нет в наличии</Alert>
            )
          ) : (
            <Button
              variant="contained"
              size="large"
              component={RouterLink}
              to="/login"
              state={{ from: location.pathname }}
            >
              Войдите, чтобы заказать
            </Button>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
            display="block"
            sx={{ mt: 3 }}
          >
            Добавлен: {formatDate(product.createdAt)}
          </Typography>
        </Grid>
      </Grid>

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
      <FeedbackSnackbar feedback={feedback} onClose={() => setFeedback(null)} />
    </Box>
  );
};
