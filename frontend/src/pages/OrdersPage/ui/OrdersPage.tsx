import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Order } from '@entities/order';
import { useCancelOrderMutation, useGetOrdersQuery } from '@features/orders';
import { getErrorMessage } from '@shared/lib/errors';
import { formatDate, formatPrice } from '@shared/lib/format';

const statusLabels: Record<Order['status'], string> = {
  Created: 'Активен',
  Cancelled: 'Отменён',
};

const OrderCard = ({ order }: { order: Order }) => {
  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();
  const [error, setError] = useState('');

  const handleCancel = async () => {
    setError('');
    try {
      await cancelOrder(order.id).unwrap();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <Paper sx={{ p: 3, mb: 2 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
          mb: 1,
        }}
      >
        <Typography variant="subtitle1">
          Заказ от {formatDate(order.createdAt)}
        </Typography>
        <Chip
          label={statusLabels[order.status]}
          color={order.status === 'Created' ? 'success' : 'default'}
          size="small"
        />
      </Box>
      <Divider sx={{ mb: 2 }} />
      {order.items.map((item) => (
        <Box
          key={item.productId}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            mb: 0.5,
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <Typography
            variant="body2"
            component={RouterLink}
            to={`/products/${item.productId}`}
            sx={{ color: 'text.primary' }}
          >
            {item.name} × {item.quantity}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {formatPrice(item.unitPrice * item.quantity)}
          </Typography>
        </Box>
      ))}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mt: 2,
        }}
      >
        <Typography variant="subtitle1">
          Итого: {formatPrice(order.totalAmount)}
        </Typography>
        {order.status === 'Created' && (
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={handleCancel}
            disabled={isCancelling}
          >
            {isCancelling ? 'Отмена...' : 'Отменить заказ'}
          </Button>
        )}
      </Box>
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </Paper>
  );
};

export const OrdersPage = () => {
  const { data: orders, isLoading } = useGetOrdersQuery();

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const active = (orders ?? []).filter((order) => order.status === 'Created');
  const archived = (orders ?? []).filter(
    (order) => order.status === 'Cancelled'
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Мои заказы
      </Typography>
      {orders && orders.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary" paragraph>
            У вас пока нет заказов
          </Typography>
          <Button variant="contained" component={RouterLink} to="/catalog">
            Перейти в каталог
          </Button>
        </Paper>
      )}
      {active.length > 0 && (
        <>
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            Активные ({active.length})
          </Typography>
          {active.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </>
      )}
      {archived.length > 0 && (
        <>
          <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
            Архив ({archived.length})
          </Typography>
          {archived.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </>
      )}
    </Box>
  );
};
