import {
  Box,
  Button,
  Card,
  CardActionArea,
  Grid,
  Typography,
} from '@mui/material';
import ArrowForward from '@mui/icons-material/ArrowForward';
import LocalShipping from '@mui/icons-material/LocalShipping';
import PersonOutline from '@mui/icons-material/PersonOutline';
import Storefront from '@mui/icons-material/Storefront';
import { useNavigate } from 'react-router-dom';
import { getCategoryIcon } from '@entities/product';
import { useGetProductsQuery } from '@features/products';

const features = [
  {
    icon: <Storefront />,
    title: 'Широкий каталог',
    text: 'Товары из разных категорий с актуальными остатками',
  },
  {
    icon: <LocalShipping />,
    title: 'Заказ в один клик',
    text: 'Оформление заказа прямо с карточки товара',
  },
  {
    icon: <PersonOutline />,
    title: 'Личный кабинет',
    text: 'История заказов и управление профилем',
  },
];

export const MainPage = () => {
  const navigate = useNavigate();
  const { data } = useGetProductsQuery({ page: 1, limit: 1 });
  const categories = data?.categories ?? [];

  return (
    <Box>
      <Box
        sx={{
          borderRadius: 4,
          px: { xs: 3, md: 8 },
          py: { xs: 6, md: 9 },
          mb: 4,
          color: 'white',
          background:
            'linear-gradient(120deg, #1a73e8 0%, #1557b0 55%, #0d3d8c 100%)',
        }}
      >
        <Typography variant="h2" component="h1" fontWeight={700} gutterBottom>
          Интернет-магазин E-Shop
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.9, mb: 4, maxWidth: 560 }}>
          Каталог товаров с фильтрами и сортировкой, оформление заказа в один
          клик и личный кабинет
        </Typography>
        <Button
          variant="contained"
          size="large"
          endIcon={<ArrowForward />}
          onClick={() => navigate('/catalog')}
          sx={{
            bgcolor: 'white',
            color: 'primary.dark',
            '&:hover': { bgcolor: '#e3ecfd' },
          }}
        >
          Перейти в каталог
        </Button>
      </Box>

      {categories.length > 0 && (
        <>
          <Typography variant="h5" gutterBottom>
            Категории
          </Typography>
          <Grid container spacing={2} sx={{ mb: 5 }}>
            {categories.map((category) => (
              <Grid key={category} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ height: '100%' }}>
                  <CardActionArea
                    onClick={() =>
                      navigate(
                        `/catalog?category=${encodeURIComponent(category)}`
                      )
                    }
                    sx={{
                      height: '100%',
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                    }}
                  >
                    <Box sx={{ color: 'primary.main', display: 'flex' }}>
                      {getCategoryIcon(category)}
                    </Box>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {category}
                    </Typography>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}

      <Grid container spacing={3}>
        {features.map((feature) => (
          <Grid key={feature.title} size={{ xs: 12, sm: 4 }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
              <Box
                sx={{
                  bgcolor: 'primary.main',
                  color: 'white',
                  borderRadius: 2,
                  p: 1,
                  display: 'flex',
                }}
              >
                {feature.icon}
              </Box>
              <Box>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feature.text}
                </Typography>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
