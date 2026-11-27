export type OrderStatus = 'Created' | 'Cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: Record<string, string> | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateOrderRequest {
  items: { productId: string; quantity: number }[];
}
