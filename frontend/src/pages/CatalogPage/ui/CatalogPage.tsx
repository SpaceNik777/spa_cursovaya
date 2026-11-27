import {
  Box,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  Pagination,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '@entities/product';
import type { SortField, SortOrder } from '@entities/product';
import { useGetProductsQuery } from '@features/products';

const PAGE_SIZE = 9;

export const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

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
      <Paper sx={{ p: 2, mb: 3 }}>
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
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : !data || data.items.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
          Товары не найдены
        </Typography>
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Найдено: {data.total}
          </Typography>
          <Grid container spacing={3}>
            {data.items.map((product) => (
              <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <ProductCard product={product} />
              </Grid>
            ))}
          </Grid>
          {data.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={data.totalPages}
                page={data.page}
                onChange={handlePageChange}
                color="primary"
                disabled={isLoading}
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};
