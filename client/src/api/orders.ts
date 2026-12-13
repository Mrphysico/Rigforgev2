import type {
  CreateOrderPayload,
  CreateOrderResponse,
  Order,
  OrderConfig,
} from '../types/order.ts';
import { apiFetch } from './client.ts';

export function getOrderConfig(signal?: AbortSignal): Promise<OrderConfig> {
  return apiFetch<OrderConfig>('/api/orders/config', { signal });
}

export function createOrder(payload: CreateOrderPayload): Promise<CreateOrderResponse> {
  return apiFetch<CreateOrderResponse>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitOrderPayment(orderId: string, utrNumber: string): Promise<Order> {
  const data = await apiFetch<{ order: Order }>(
    `/api/orders/${encodeURIComponent(orderId)}/payment`,
    {
      method: 'POST',
      body: JSON.stringify({ utrNumber }),
    },
  );
  return data.order;
}

export async function getMyOrders(signal?: AbortSignal): Promise<Order[]> {
  const data = await apiFetch<{ orders: Order[] }>('/api/orders', { signal });
  return data.orders;
}

export async function cancelOrder(orderId: string): Promise<Order> {
  const data = await apiFetch<{ order: Order }>(
    `/api/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      method: 'POST',
    },
  );
  return data.order;
}
