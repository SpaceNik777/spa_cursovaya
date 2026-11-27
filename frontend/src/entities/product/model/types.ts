export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  createdAt: string;
}

export type SortField = 'name' | 'price' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface ProductsQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  priceMin?: string;
  priceMax?: string;
  sortBy?: SortField;
  sortOrder?: SortOrder;
}

export interface ProductsResponse {
  items: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  categories: string[];
}
