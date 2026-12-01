import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  MenuItem,
  Pagination,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard, ProductCardSkeleton } from '@entities/product';
import type { Product, SortField, SortOrder } from '@entities/product';
import { useGetProductsQuery } from '@features/products';
import { useCreateOrderMutation } from '@features/orders';
import { useAppSelector } from '@shared/lib/redux';
import { FeedbackSnackbar, type Feedback } from '@shared/ui';

const PAGE_SIZE = 9;

// КАТАЛОГ: список товаров с фильтрами, сортировкой и пагинацией.
//
// Ключевая идея: состояние фильтров живёт в URL (?page=2&search=...),
// а не в useState. Плюсы: ссылку с фильтрами можно отправить другому
// человеку, кнопка «назад» возвращает к предыдущей выборке, а при
// перезагрузке страницы выборка восстанавливается.
// RTK Query читает эти параметры и выполняет фильтрацию НА СЕРВЕРЕ.
export const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const isAuthenticated = useAppSelector((state) => state.auth.user) !== null;
  const [createOrder] = useCreateOrderMutation();
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const page = Number(searchParams.get('page')) || 1;
  const search = searchParams.get('search') ?? '';
  const category = searchParams.get('category') ?? '';
  const priceMin = searchParams.get('priceMin') ?? '';
  const priceMax = searchParams.get('priceMax') ?? '';
  const sortBy = (searchParams.get('sortBy') ?? 'createdAt') as SortField;
  const sortOrder = (searchParams.get('sortOrder') ?? 'desc') as SortOrder;

  const [searchInput, setSearchInput] = useState(search);
  const [priceMinInput, setPriceMinInput] = useState(priceMin);
  const [priceMaxInput, setPriceMaxInput] = useState(priceMax);

  const { data, isLoading } = useGetProductsQuery({
    page,
    limit: PAGE_SIZE,
    search,
    category,
    priceMin,
    priceMax,
    sortBy,
    sortOrder,
  });

  // «Заказать» прямо с карточки: создаём заказ на 1 штуку.
  // Возвращаем true/false, чтобы карточка показала снекбар успеха
  // только если сервер реально создал заказ (ошибку показываем здесь).
  const handleOrder = async (product: Product): Promise<boolean> => {
    try {
      await createOrder({
        items: [{ productId: product.id, quantity: 1 }],
      }).unwrap();
      return true;
    } catch (error) {
      const message =
        error && typeof error === 'object' && 'data' in error
          ? String(
              (error as { data?: { message?: string } }).data?.message ??
                'Не удалось оформить заказ'
            )
          : 'Не удалось оформить заказ';
      setFeedback({ message, severity: 'error' });
      return false;
    }
  };

  // Собирает новое состояние URL из старого + patch.
  // Пустое значение удаляет параметр (фильтр снят).
  // resetPage: при смене фильтров возвращаемся на 1-ю страницу,
  // но при клике по пагинации параметр page обновляется сам.
  const applyParams = (patch: Record<string, string>, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patch)) {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    if (resetPage && !('page' in patch)) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    applyParams({ search: searchInput.trim() });
  };

  const handlePriceSubmit = (event: FormEvent) => {
    event.preventDefault();
    applyParams({
      priceMin: priceMinInput.trim(),
      priceMax: priceMaxInput.trim(),
    });
  };

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    applyParams({ page: String(value) }, false);
    window.scrollTo({ top: 0 });
  };

  const handleReset = () => {
    setSearchInput('');
    setPriceMinInput('');
    setPriceMaxInput('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Каталог товаров
      </Typography>
      <Paper sx={{ p: 2, mb: 3, position: 'sticky', top: 8, zIndex: 2 }}>
        <Box
          component="form"
          onSubmit={handleSearchSubmit}
          sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}
        >
          <TextField
            label="Поиск"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            size="small"
            sx={{ minWidth: 220 }}
          />
          <Button type="submit" variant="contained">
            Найти
          </Button>
        </Box>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <TextField
            select
            label="Категория"
            value={category}
            onChange={(e) => applyParams({ category: e.target.value })}
            size="small"
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">Все категории</MenuItem>
            {(data?.categories ?? []).map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>
          <Box
            component="form"
            onSubmit={handlePriceSubmit}
            sx={{
              display: 'flex',
              gap: 2,
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <TextField
              label="Цена от"
              type="number"
              value={priceMinInput}
              onChange={(e) => setPriceMinInput(e.target.value)}
              size="small"
              sx={{ width: 120 }}
            />
            <TextField
              label="Цена до"
              type="number"
              value={priceMaxInput}
              onChange={(e) => setPriceMaxInput(e.target.value)}
              size="small"
              sx={{ width: 120 }}
            />
            <Button type="submit" variant="outlined" size="small">
              Применить
            </Button>
          </Box>
          <TextField
            select
            label="Сортировка"
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split(':');
              applyParams({ sortBy: field, sortOrder: order });
            }}
            size="small"
            sx={{ minWidth: 220 }}
          >
            <MenuItem value="createdAt:desc">Сначала новые</MenuItem>
            <MenuItem value="createdAt:asc">Сначала старые</MenuItem>
            <MenuItem value="price:asc">Цена: по возрастанию</MenuItem>
            <MenuItem value="price:desc">Цена: по убыванию</MenuItem>
            <MenuItem value="name:asc">Название: А-Я</MenuItem>
            <MenuItem value="name:desc">Название: Я-А</MenuItem>
          </TextField>
          <Button variant="text" size="small" onClick={handleReset}>
            Сбросить фильтры
          </Button>
        </Box>
      </Paper>

      {isLoading ? (
        <Grid container spacing={3}>
          {Array.from({ length: PAGE_SIZE }, (_, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
              <ProductCardSkeleton />
            </Grid>
          ))}
        </Grid>
      ) : !data || data.items.length === 0 ? (
        <Box sx={{ py: 10, textAlign: 'center', color: 'text.secondary' }}>
          <SearchOffIcon sx={{ fontSize: 64, mb: 2 }} />
          <Typography variant="h6">Товары не найдены</Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Попробуйте изменить параметры фильтров
          </Typography>
          <Button variant="outlined" onClick={handleReset}>
            Сбросить фильтры
          </Button>
        </Box>
      ) : (
        <>
          <Chip label={`Найдено: ${data.total}`} size="small" sx={{ mb: 2 }} />
          <Grid container spacing={3}>
            {data.items.map((product) => (
              <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <ProductCard
                  product={product}
                  isAuthenticated={isAuthenticated}
                  onOrder={handleOrder}
                  onFeedback={setFeedback}
                />
              </Grid>
            ))}
          </Grid>
          {data.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              {isLoading ? (
                <CircularProgress size={28} />
              ) : (
                <Pagination
                  count={data.totalPages}
                  page={data.page}
                  onChange={handlePageChange}
                  color="primary"
                />
              )}
            </Box>
          )}
        </>
      )}
      <FeedbackSnackbar feedback={feedback} onClose={() => setFeedback(null)} />
    </Box>
  );
};
