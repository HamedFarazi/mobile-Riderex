import { apiClient, unwrapResponse } from '@/api/client';
import { Address, Order } from '@/types/api.types';

export interface CreateAddressPayload {
  title?: string;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  address: string;
  isDefault?: boolean;
}

function normalizeArray<T>(payload: unknown, keys: string[]): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    for (const key of keys) {
      const val = (payload as Record<string, unknown>)[key];
      if (Array.isArray(val)) return val as T[];
    }
  }
  return [];
}

export const ordersApi = {
  async getAddresses(): Promise<Address[]> {
    const res = await apiClient.get('/addresses');
    return normalizeArray<Address>(unwrapResponse(res.data), ['items', 'addresses', 'data']);
  },

  async createAddress(payload: CreateAddressPayload): Promise<Address> {
    const res = await apiClient.post('/addresses', payload);
    const raw = unwrapResponse<Address | { address: Address }>(res.data);
    if (raw && typeof raw === 'object' && 'address' in raw && typeof raw.address === 'object' && raw.address) {
      return raw.address;
    }
    return raw as Address;
  },

  async deleteAddress(id: string): Promise<void> {
    await apiClient.delete(`/addresses/${encodeURIComponent(id)}`);
  },

  async getOrders(): Promise<Order[]> {
    const res = await apiClient.get('/orders');
    return normalizeArray<Order>(unwrapResponse(res.data), ['items', 'orders', 'data']);
  },

  async getOrderById(id: string): Promise<Order> {
    const res = await apiClient.get(`/orders/${encodeURIComponent(id)}`);
    const raw = unwrapResponse<Order | { order: Order }>(res.data);
    if (raw && typeof raw === 'object' && 'order' in raw && raw.order) {
      return raw.order;
    }
    return raw as Order;
  },
};
