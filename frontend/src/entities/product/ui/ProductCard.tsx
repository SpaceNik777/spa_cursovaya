import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import type { Feedback } from '@shared/ui';
import type { Product } from '@entities/product';
import { ProductImage } from './ProductImage';
import { formatPrice } from '@shared/lib/format';

interface ProductCardProps {
  product: Product;
  isAuthenticated: boolean;
  onOrder: (product: Product) => Promise<boolean>;
  onFeedback?: (feedback: Feedback) => void;
}

// КАРТОЧКА ТОВАРА В КАТАЛОГЕ.
// Данные приходят пропсом из CatalogPage (тот получает их из RTK Query).
// Поведение кнопки зависит от того, вошёл ли пользователь:
//  гость    — «Войдите, чтобы заказать» (ссылка на /login);
//  вошедший — «Заказать»: создаёт заказ на 1 штуку и показывает
//             зелёный снекбар об успехе (текст ошибки вернёт сервер).
// Hover-эффект (подъём карточки) описан в sx у Card.
export const ProductCard = ({
  product,
  isAuthenticated,
  onOrder,
  onFeedback,
}: ProductCardProps) => {
  const [isOrdering, setIsOrdering] = useState(false);
  const location = useLocation();

  const feedback = (item: Feedback) => {
    if (onFeedback) {
      onFeedback(item);
    }
  };

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 8,
        },
      }}
    >
      <Box sx={{ position: 'relative' }}>
        <Box
          component={RouterLink}
          to={`/products/${product.id}`}
          sx={{ display: 'block', textDecoration: 'none' }}
        >
          <ProductImage product={product} height={150} />
        </Box>
        <Chip
          label={
            product.stock > 0 ? `В наличии: ${product.stock}` : 'Нет в наличии'
          }
          size="small"
          color={product.stock > 0 ? 'success' : 'default'}
          sx={{ position: 'absolute', top: 8, right: 8 }}
        />
      </Box>
      <CardContent sx={{ flexGrow: 1, pb: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {product.category}
        </Typography>
        <Typography
          variant="h6"
          component={RouterLink}
          to={`/products/${product.id}`}
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textDecoration: 'none',
            color: 'text.primary',
            lineHeight: 1.3,
            minHeight: '2.6em',
            mb: 1,
          }}
        >
          {product.name}
        </Typography>
        <Typography variant="h6" color="primary.main" fontWeight={700}>
          {formatPrice(product.price)}
        </Typography>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2, pt: 0, gap: 1 }}>
        {product.stock > 0 &&
          (isAuthenticated ? (
            <Button
              size="small"
              variant="contained"
              disabled={isOrdering}
              onClick={async () => {
                setIsOrdering(true);
                try {
                  const ordered = await onOrder(product);
                  if (ordered) {
                    feedback({
                      message: `«${product.name}» заказан`,
                      severity: 'success',
                    });
                  }
                } finally {
                  setIsOrdering(false);
                }
              }}
            >
              {isOrdering ? '...' : 'Заказать'}
            </Button>
          ) : (
            <Button
              size="small"
              variant="outlined"
              component={RouterLink}
              to="/login"
              state={{ from: location.pathname }}
            >
              Войдите, чтобы заказать
            </Button>
          ))}
        <Button
          size="small"
          component={RouterLink}
          to={`/products/${product.id}`}
        >
          Подробнее
        </Button>
      </CardActions>
    </Card>
  );
};
