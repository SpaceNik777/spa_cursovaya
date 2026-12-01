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
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Order } from '@entities/order';
import { useCancelOrderMutation, useGetOrdersQuery } from '@features/orders';
import { useGetUsersQuery } from '@features/users';
import { useAppSelector } from '@shared/lib/redux';
import { getErrorMessage } from '@shared/lib/errors';
import { formatDate, formatPrice } from '@shared/lib/format';
import { FeedbackSnackbar, type Feedback } from '@shared/ui';

const statusLabels: Record<Order['status'], string> = {
  Created: 'Активен',
  Cancelled: 'Отменён',
};

interface OrderCardProps {
  order: Order;
  ownerEmail?: string;
  onFeedback?: (feedback: Feedback) => void;
}

const OrderCard = ({ order, ownerEmail, onFeedback }: OrderCardProps) => {
  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();
  const [error, setError] = useState('');

  // Отмена доступна, пока статус 'Created' (в архиве кнопки нет).
  // После ответа сервера RTK Query перезапросит списки заказов и остатков,
  // карточка сама переместится в архив.
  const handleCancel = async () => {
    setError('');
    try {
      await cancelOrder(order.id).unwrap();
      if (onFeedback) {
        onFeedback({
          message: 'Заказ отменён, товар вернулся в наличие',
          severity: 'success',
        });
      }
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
        <Box>
          <Typography variant="subtitle1">
            Заказ от {formatDate(order.createdAt)}
          </Typography>
          {ownerEmail && (
            <Typography variant="caption" color="text.secondary">
              Клиент: {ownerEmail}
            </Typography>
          )}
        </Box>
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

// СТРАНИЦА ЗАКАЗОВ. Два режима:
//  клиент — «Мои заказы» (сервер сам вернёт только его заказы);
//  админ  — «Все заказы»: сервер вернёт заказы всех пользователей,
//           а email владельца мы подставляем из справочника /users
//           (Map даёт быстрый поиск userId -> email без вложенных циклов).
// Заказы разбиваются на «Активные» и «Архив» по статусу с сервера.
export const OrdersPage = () => {
  const user = useAppSelector((state) => state.auth.user);
  const isAdmin = user?.role === 'admin';
  const { data: orders, isLoading } = useGetOrdersQuery();
  const { data: users } = useGetUsersQuery(undefined, { skip: !isAdmin });
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const emailById = useMemo(
    () => new Map((users ?? []).map((item) => [item.id, item.email])),
    [users]
  );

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
        {isAdmin ? 'Все заказы' : 'Мои заказы'}
      </Typography>
      {isAdmin && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Режим администратора: видны заказы всех клиентов, можно отменить любой
          активный
        </Typography>
      )}
      {orders && orders.length === 0 && (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <ReceiptLongIcon
            sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }}
          />
          <Typography color="text.secondary" paragraph>
            {isAdmin ? 'Заказов пока нет' : 'У вас пока нет заказов'}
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
            <OrderCard
              key={order.id}
              order={order}
              ownerEmail={emailById.get(order.userId)}
              onFeedback={setFeedback}
            />
          ))}
        </>
      )}
      {archived.length > 0 && (
        <>
          <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
            Архив ({archived.length})
          </Typography>
          {archived.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              ownerEmail={emailById.get(order.userId)}
              onFeedback={setFeedback}
            />
          ))}
        </>
      )}
      <FeedbackSnackbar feedback={feedback} onClose={() => setFeedback(null)} />
    </Box>
  );
};
