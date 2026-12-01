import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useCreateProductMutation,
  useGetProductQuery,
  useGetProductsQuery,
  useUpdateProductMutation,
} from '@features/products';
import type { ProductFormValues } from '@features/products';
import { getErrorMessage } from '@shared/lib/errors';

interface EditForm {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
}

const emptyForm: EditForm = {
  name: '',
  description: '',
  price: '',
  category: '',
  stock: '',
};

// Страница создания И редактирования товара (только админ).
// Одна форма на два режима: если в URL есть :id — редактирование
// (данные подгружаются с сервера), если нет — создание нового.
export const ProductEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  // Режим определяется наличием id в маршруте
  const isEdit = Boolean(id);

  const { data: product, isLoading: isLoadingProduct } = useGetProductQuery(
    id ?? '',
    {
      skip: !isEdit,
    }
  );
  const { data: categoriesData } = useGetProductsQuery({ page: 1, limit: 1 });
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  const [form, setForm] = useState<EditForm>(emptyForm);
  const [formError, setFormError] = useState('');

  // Когда товар пришёл с сервера — раскладываем его поля в форму.
  // Без useEffect форма осталась бы пустой при переходе в режим правки.
  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        description: product.description,
        price: String(product.price),
        category: product.category,
        stock: String(product.stock),
      });
    }
  }, [product]);

  const handleChange =
    (field: keyof EditForm) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };

  // Сохранение: та же валидация, что и на сервере, затем выбор мутации —
  // create (POST) в режиме создания или update (PUT) в режиме правки.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    const price = Number(form.price);
    const stock = Number(form.stock);
    if (!form.name.trim() || !form.category.trim()) {
      setFormError('Заполните название и категорию');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setFormError('Укажите корректную цену');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFormError('Укажите корректный остаток на складе');
      return;
    }
    const body: ProductFormValues = {
      name: form.name.trim(),
      description: form.description,
      price,
      category: form.category.trim(),
      stock,
    };
    try {
      if (isEdit && id) {
        const updated = await updateProduct({ id, ...body }).unwrap();
        navigate(`/products/${updated.id}`);
      } else {
        const created = await createProduct(body).unwrap();
        navigate(`/products/${created.id}`);
      }
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  if (isEdit && isLoadingProduct) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const isLoading = isCreating || isUpdating;

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto' }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          {isEdit ? 'Редактирование товара' : 'Новый товар'}
        </Typography>
        {formError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {formError}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Название"
            value={form.name}
            onChange={handleChange('name')}
            fullWidth
            margin="normal"
            required
          />
          <TextField
            label="Описание"
            value={form.description}
            onChange={handleChange('description')}
            fullWidth
            margin="normal"
            multiline
            minRows={3}
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Цена, ₽"
                type="number"
                value={form.price}
                onChange={handleChange('price')}
                fullWidth
                margin="normal"
                required
                inputProps={{ min: 0, step: 1 }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Остаток на складе"
                type="number"
                value={form.stock}
                onChange={handleChange('stock')}
                fullWidth
                margin="normal"
                required
                inputProps={{ min: 0, step: 1 }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                label="Категория"
                value={form.category}
                onChange={handleChange('category')}
                fullWidth
                margin="normal"
                required
              />
            </Grid>
          </Grid>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
            {(categoriesData?.categories ?? []).map((item) => (
              <Button
                key={item}
                size="small"
                variant="text"
                onClick={() => setForm((prev) => ({ ...prev, category: item }))}
              >
                {item}
              </Button>
            ))}
          </Box>
          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button type="submit" variant="contained" disabled={isLoading}>
              {isLoading ? 'Сохранение...' : 'Сохранить'}
            </Button>
            <Button variant="text" onClick={() => navigate(-1)}>
              Отмена
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};
