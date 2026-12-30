import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, XCircle } from 'lucide-react-native';

import { getApiErrorMessage } from '@/api/client';
import { ordersApi } from '@/api/orders.api';
import { generateIdempotencyKey, paymentApi } from '@/api/payment.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { LoadingView } from '@/components/ui/StateViews';
import { PAYMENT_DEEP_LINK_URI } from '@/config/constants';
import { formatToman, toPersianDigits } from '@/utils/format';
import { colors, radii, spacing } from '@/theme/tokens';

export default function PaymentResultScreen() {
  const params = useLocalSearchParams<{
    orderId?: string;
    status?: string;
    trackId?: string;
  }>();

  const [retrying, setRetrying] = useState(false);

  const orderQuery = useQuery({
    queryKey: ['order', params.orderId],
    queryFn: () => ordersApi.getOrderById(params.orderId!),
    enabled: Boolean(params.orderId),
  });

  const order = orderQuery.data;
  const serverPaymentStatus = order?.paymentStatus?.toLowerCase();
  const urlStatus = params.status?.toLowerCase();

  const isSuccess =
    serverPaymentStatus === 'paid' ||
    serverPaymentStatus === 'success' ||
    urlStatus === 'success' ||
    urlStatus === 'paid';

  const isFailed =
    serverPaymentStatus === 'failed' ||
    urlStatus === 'failed' ||
    urlStatus === 'cancelled';

  const handleRetryPayment = async () => {
    if (!params.orderId) return;
    setRetrying(true);
    try {
      const key = generateIdempotencyKey(`retry-${params.orderId}`);
      const { paymentUrl, trackId } = await paymentApi.initiateOrderPayment(
        params.orderId,
        key
      );
      if (!paymentUrl) {
        throw new Error('لینک درگاه پرداخت دریافت نشد.');
      }
      const res = await WebBrowser.openAuthSessionAsync(paymentUrl, PAYMENT_DEEP_LINK_URI);
      if (res.type === 'success' && res.url) {
        const parsed = Linking.parse(res.url);
        const qp = parsed.queryParams ?? {};
        router.replace({
          pathname: '/payment/result',
          params: {
            orderId: String(qp.orderId ?? params.orderId),
            status: String(qp.status ?? 'pending'),
            trackId: String(qp.trackId ?? trackId ?? ''),
          },
        });
      } else {
        orderQuery.refetch();
      }
    } catch (err) {
      Alert.alert('خطا', getApiErrorMessage(err));
    } finally {
      setRetrying(false);
    }
  };

  if (orderQuery.isLoading) {
    return (
      <ScreenContainer>
        <LoadingView message="در حال بررسی وضعیت تراکنش..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View
          style={[
            styles.iconCircle,
            isSuccess
              ? styles.iconSuccess
              : isFailed
                ? styles.iconFailed
                : styles.iconPending,
          ]}
        >
          {isSuccess ? (
            <CheckCircle2 color={colors.success} size={42} />
          ) : isFailed ? (
            <XCircle color={colors.danger} size={42} />
          ) : (
            <Clock color={colors.warning} size={42} />
          )}
        </View>

        <AppText weight="extraBold" style={styles.title}>
          {isSuccess
            ? 'پرداخت با موفقیت انجام شد'
            : isFailed
              ? 'پرداخت ناموفق یا لغو شد'
              : 'سفارش در انتظار تایید پرداخت'}
        </AppText>

        <AppText color={colors.textSecondary} style={styles.subtitle}>
          {isSuccess
            ? 'سفارش شما در رایدرکس ثبت شد و در حال پردازش است.'
            : isFailed
              ? 'در صورت کسر وجه، مبلغ حداکثر تا ۷۲ ساعت به حساب شما بازمی‌گردد.'
              : 'وضعیت پرداخت سفارش شما هنوز نهایی نشده است.'}
        </AppText>

        <View style={styles.infoCard}>
          {params.orderId ? (
            <View style={styles.infoRow}>
              <AppText color={colors.textMuted} style={styles.infoLabel}>
                شماره سفارش
              </AppText>
              <AppText weight="bold" style={styles.infoVal}>
                {toPersianDigits(order?.orderNumber || params.orderId)}
              </AppText>
            </View>
          ) : null}

          {params.trackId || order?.trackId ? (
            <View style={styles.infoRow}>
              <AppText color={colors.textMuted} style={styles.infoLabel}>
                کد رهگیری زیبال
              </AppText>
              <AppText weight="bold" style={styles.infoVal}>
                {toPersianDigits(params.trackId || order?.trackId || '')}
              </AppText>
            </View>
          ) : null}

          {order ? (
            <View style={styles.infoRow}>
              <AppText color={colors.textMuted} style={styles.infoLabel}>
                مبلغ سفارش
              </AppText>
              <AppText weight="bold" color={colors.primary} style={styles.infoVal}>
                {formatToman(order.totalAmount ?? order.total ?? 0)}
              </AppText>
            </View>
          ) : null}
        </View>

        <View style={styles.actions}>
          {!isSuccess && params.orderId ? (
            <Button
              title="پرداخت مجدد سفارش"
              loading={retrying}
              onPress={handleRetryPayment}
            />
          ) : null}

          {params.orderId ? (
            <Button
              title="مشاهده جزئیات سفارش"
              variant={isSuccess ? 'primary' : 'secondary'}
              onPress={() =>
                router.replace({
                  pathname: '/orders/[id]',
                  params: { id: params.orderId! },
                })
              }
            />
          ) : null}

          <Button
            title="بازگشت به صفحه اصلی"
            variant="outline"
            onPress={() => router.replace('/(tabs)')}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSuccess: {
    backgroundColor: colors.successMuted,
  },
  iconFailed: {
    backgroundColor: colors.dangerMuted,
  },
  iconPending: {
    backgroundColor: colors.warningMuted,
  },
  title: {
    fontSize: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 22,
  },
  infoCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 13,
  },
  infoVal: {
    fontSize: 13,
  },
  actions: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
