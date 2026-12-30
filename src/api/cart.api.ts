import { apiClient, unwrapResponse } from '@/api/client';
import { Cart, CartItem, CheckoutPreview, Order } from '@/types/api.types';

function normalizeCart(raw: unknown): Cart {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const cartObj = (obj.cart && typeof obj.cart === 'object' ? obj.cart : obj) as Record<
    string,
    unknown
  >;
  const items = Array.isArray(cartObj.items) ? (cartObj.items as CartItem[]) : [];

  return {
    id: cartObj.id as string | undefined,
    items,
    subtotal: Number(cartObj.subtotal ?? 0),
    discountAmount: Number(cartObj.discountAmount ?? 0),
    shippingCost: Number(cartObj.shippingCost ?? 0),
    totalAmount: Number(cartObj.totalAmount ?? cartObj.total ?? 0),
    total: Number(cartObj.total ?? cartObj.totalAmount ?? 0),
    itemCount: Number(
      cartObj.itemCount ?? items.reduce((sum, item) => sum + (item.quantity || 1), 0)
    ),
  };
}

export const cartApi = {
  async getCart(): Promise<Cart> {
    const res = await apiClient.get('/cart');
    return normalizeCart(unwrapResponse(res.data));
  },

  async addItem(productId: string, quantity = 1): Promise<Cart> {
    const res = await apiClient.post('/cart/items', { productId, quantity });
    return normalizeCart(unwrapResponse(res.data));
  },

  async updateItemQuantity(itemId: string, quantity: number): Promise<Cart> {
    const res = await apiClient.patch(`/cart/items/${encodeURIComponent(itemId)}`, {
      quantity,
    });
    return normalizeCart(unwrapResponse(res.data));
  },

  async removeItem(itemId: string): Promise<Cart> {
    const res = await apiClient.delete(`/cart/items/${encodeURIComponent(itemId)}`);
    return normalizeCart(unwrapResponse(res.data));
  },

  async previewCheckout(payload: {
    addressId?: string;
    couponCode?: string;
  }): Promise<CheckoutPreview> {
    const res = await apiClient.post('/checkout/preview', payload);
    return unwrapResponse<CheckoutPreview>(res.data);
  },

  async createOrder(payload: {
    addressId: string;
    note?: string;
    couponCode?: string;
  }): Promise<Order> {
    const res = await apiClient.post('/checkout/orders', payload);
    const raw = unwrapResponse<Order | { order: Order }>(res.data);
    if (raw && typeof raw === 'object' && 'order' in raw && raw.order) {
      return raw.order;
    }
    return raw as Order;
  },
};
