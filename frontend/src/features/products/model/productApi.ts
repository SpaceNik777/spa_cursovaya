// RTK Query эндпоинты товаров: чтение каталога и полный CRUD (для админа).

import { baseApi } from '@shared/api/baseApi';
import type {
  Product,
  ProductsQuery,
  ProductsResponse,
} from '@entities/product';

// Данные формы создания/редактирования товара
export interface ProductFormValues {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
}

export const productApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // GET /products — список с ФИЛЬТРАМИ, СОРТИРОВКОЙ и ПАГИНАЦИЕЙ.
    // Все параметры уходят в query-строку (?page=2&limit=9&search=...),
    // фильтрацию выполняет сервер, клиент получает только нужную страницу.
    getProducts: build.query<ProductsResponse, ProductsQuery>({
      query: (params) => ({ url: '/products', params }),
      // Поминаем весь список меткой { Product, id: 'LIST' }
      providesTags: [{ type: 'Product', id: 'LIST' }],
    }),
    // GET /products/:id — одна карточка товара
    getProduct: build.query<Product, string>({
      query: (id) => `/products/${id}`,
      // Свой тег на каждый id: после обновления товара инвалидируется
      // только его кеш, а не весь список
      providesTags: (_result, _error, id) => [{ type: 'Product', id }],
    }),
    // POST /products — создать (только админ на сервере).
    // invalidatesTags: после успешного ответа тег LIST «протухает»,
    // и RTK Query сам перезапрашивает каталог — товары появляются мгновенно.
    createProduct: build.mutation<Product, ProductFormValues>({
      query: (body) => ({ url: '/products', method: 'POST', body }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),
    // PUT /products/:id — обновить. Инвалидируем и список, и сам товар
    // (его детальная страница тоже должна показать новые данные).
    updateProduct: build.mutation<Product, ProductFormValues & { id: string }>({
      query: ({ id, ...body }) => ({
        url: `/products/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Product', id: 'LIST' },
        { type: 'Product', id },
      ],
    }),
    // DELETE /products/:id — удалить. Список в каталоге обновится сам.
    deleteProduct: build.mutation<void, string>({
      query: (id) => ({ url: `/products/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),
  }),
});

// Хуки автоматически появляются под каждый эндпоинт
export const {
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productApi;
