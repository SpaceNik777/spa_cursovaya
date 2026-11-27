import { baseApi } from '@shared/api/baseApi';
import type {
  Product,
  ProductsQuery,
  ProductsResponse,
} from '@entities/product';

export const productApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getProducts: build.query<ProductsResponse, ProductsQuery>({
      query: (params) => ({ url: '/products', params }),
      providesTags: [{ type: 'Product', id: 'LIST' }],
    }),
    getProduct: build.query<Product, string>({
      query: (id) => `/products/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Product', id }],
    }),
  }),
});

export const { useGetProductsQuery, useGetProductQuery } = productApi;
