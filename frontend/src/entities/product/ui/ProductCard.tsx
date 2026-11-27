import { Box, Card, CardContent, Chip, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { Product } from '@entities/product';
import { formatPrice } from '@shared/lib/format';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => (
  <Card
    component={RouterLink}
    to={`/products/${product.id}`}
    sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      textDecoration: 'none',
      color: 'inherit',
      transition: 'box-shadow 0.2s',
      '&:hover': {
        boxShadow: 6,
      },
    }}
  >
    <CardContent sx={{ flexGrow: 1 }}>
      <Box
        sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 1 }}
      >
        <Chip label={product.category} size="small" variant="outlined" />
        <Chip
          label={
            product.stock > 0 ? `В наличии: ${product.stock}` : 'Нет в наличии'
          }
          size="small"
          color={product.stock > 0 ? 'success' : 'default'}
        />
      </Box>
      <Typography variant="h6" component="h3" gutterBottom>
        {product.name}
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          mb: 2,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {product.description}
      </Typography>
      <Typography variant="h6" color="primary">
        {formatPrice(product.price)}
      </Typography>
    </CardContent>
  </Card>
);
