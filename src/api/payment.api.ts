import { apiClient, unwrapResponse } from '@/api/client';
import { PAYMENT_DEEP_LINK_URI } from '@/config/constants';
import { PaymentInitiateResponse } from '@/types/api.types';

/**
 * Generates a unique idempotency key for payment initiation requests.
 */
export function generateIdempotencyKey(prefix = 'mob'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `${prefix}-${time}-${rand}`;
}

export const paymentApi = {
  async initiateOrderPayment(
    orderId: string,
    idempotencyKey?: string
  ): Promise<{ paymentUrl: string; trackId?: string }> {
    const key = idempotencyKey || generateIdempotencyKey(`order-${orderId}`);

    const res = await apiClient.post(
      `/payments/orders/${encodeURIComponent(orderId)}/initiate`,
      {
        platform: 'mobile',
        callbackUrl: PAYMENT_DEEP_LINK_URI,
      },
      {
        headers: {
          'x-idempotency-key': key,
        },
      }
    );

    const data = unwrapResponse<PaymentInitiateResponse>(res.data);
    const paymentUrl =
      data.paymentUrl || data.url || data.redirectUrl || data.gatewayUrl || '';

    return {
      paymentUrl,
      trackId: data.trackId ? String(data.trackId) : undefined,
    };
  },
};
