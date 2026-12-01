import { Box } from '@mui/material';
import CheckroomIcon from '@mui/icons-material/Checkroom';
import DevicesIcon from '@mui/icons-material/Devices';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import YardIcon from '@mui/icons-material/Yard';
import type { ReactElement } from 'react';
import type { Product } from '@entities/product';

interface CategoryStyle {
  from: string;
  to: string;
  icon: ReactElement;
}

const fallbackStyle: CategoryStyle = {
  from: '#90a4ae',
  to: '#546e7a',
  icon: <ShoppingBagIcon />,
};

const categoryStyles: Record<string, CategoryStyle> = {
  Электроника: { from: '#42a5f5', to: '#1565c0', icon: <DevicesIcon /> },
  Одежда: { from: '#ffb74d', to: '#ef6c00', icon: <CheckroomIcon /> },
  Книги: { from: '#4db6ac', to: '#00695c', icon: <MenuBookIcon /> },
  'Дом и сад': { from: '#81c784', to: '#2e7d32', icon: <YardIcon /> },
};

const categoryIcons: Record<string, ReactElement> = {
  Электроника: <DevicesIcon />,
  Одежда: <CheckroomIcon />,
  Книги: <MenuBookIcon />,
  'Дом и сад': <YardIcon />,
};

export const getCategoryIcon = (category: string): ReactElement =>
  categoryIcons[category] ?? <ShoppingBagIcon />;

export const getCategoryStyle = (category: string): CategoryStyle =>
  categoryStyles[category] ?? fallbackStyle;

const hashCode = (value: string): number =>
  [...value].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) | 0, 7);

interface ProductImageProps {
  product: Pick<Product, 'id' | 'category'>;
  height?: number;
}

export const ProductImage = ({ product, height = 160 }: ProductImageProps) => {
  const style = getCategoryStyle(product.category);
  const angle = hashCode(product.id) % 2 === 0 ? 135 : 45;

  return (
    <Box
      sx={{
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(${angle}deg, ${style.from}, ${style.to})`,
        color: 'rgba(255, 255, 255, 0.92)',
        '& svg': {
          fontSize: height >= 300 ? 96 : 52,
        },
      }}
    >
      {style.icon}
    </Box>
  );
};
