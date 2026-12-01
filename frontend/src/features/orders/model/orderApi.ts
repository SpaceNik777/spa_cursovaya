// RTK Query эндпоинты заказов.

import { baseApi } from '@shared/api/baseApi';
import type { CreateOrderRequest, Order } from '@entities/order';

export const orderApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // GET /orders — для клиента сервер вернёт только СВОИ заказы,
    // для админа — все заказы всех пользователей (модерация).
    getOrders: build.query<Order[], void>({
      query: () => '/orders',
      providesTags: [{ type: 'Order', id: 'LIST' }],
    }),
    // POST /orders — оформление заказа. Сервер проверяет остатки на складе,
    // списывает товар и создаёт запись.
    // Инвалидируем ДВА тега: список заказов (новый заказ появится) и
    // список товаров (остатки уменьшились — в каталоге обновится «В наличии»).
    createOrder: build.mutation<Order, CreateOrderRequest>({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: [
        { type: 'Order', id: 'LIST' },
        { type: 'Product', id: 'LIST' },
      ],
    }),
    // PUT /orders/:id/cancel — отмена: статус меняется на Cancelled,
    // товар возвращается на склад. Тоже обновляем оба списка.
    cancelOrder: build.mutation<void, string>({
      query: (id) => ({ url: `/orders/${id}/cancel`, method: 'PUT' }),
      invalidatesTags: [
        { type: 'Order', id: 'LIST' },
        { type: 'Product', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useCreateOrderMutation,
  useCancelOrderMutation,
} = orderApi;
