// Скелетон карточки: показывается в каталоге, пока товары грузятся.
// По размерам повторяет ProductCard, поэтому при загрузке страница
// не «прыгает» (нет layout shift) — пользователь видит структуру сразу.
import { Box, Card, Skeleton } from '@mui/material';

export const ProductCardSkeleton = () => (
  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    <Skeleton variant="rectangular" height={150} />
    <Box sx={{ p: 2, flexGrow: 1 }}>
      <Skeleton width="40%" sx={{ mb: 1 }} />
      <Skeleton height={32} sx={{ mb: 1 }} />
      <Skeleton width="70%" />
    </Box>
    <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1 }}>
      <Skeleton variant="rounded" width={110} height={36} />
      <Skeleton variant="rounded" width={110} height={36} />
    </Box>
  </Card>
);
