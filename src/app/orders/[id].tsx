import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Package } from 'lucide-react-native';

import { getApiErrorMessage } from '@/api/client';
import { ordersApi } from '@/api/orders.api';
import { generateIdempotencyKey, paymentApi } from '@/api/payment.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ErrorView, LoadingView } from '@/components/ui/StateViews';
import { PAYMENT_DEEP_LINK_URI } from '@/config/constants';
import { formatToman, toPersianDigits } from '@/utils/format';
import { colors, radii, spacing } from '@/theme/tokens';

export default function OrderDetailScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const [paying, setPaying] = useState(false);

  const { data: order, isLoading, isError, refetch } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersApi.getOrderById(id),
    enabled: Boolean(id),
  });

  const handlePayNow = async () => {
    if (!order) return;
    setPaying(true);
    try {
      const key = generateIdempotencyKey(`order-${order.id}`);
      const { paymentUrl, trackId } = await paymentApi.initiateOrderPayment(order.id, key);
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
            orderId: String(qp.orderId ?? order.id),
            status: String(qp.status ?? 'pending'),
            trackId: String(qp.trackId ?? trackId ?? ''),
          },
        });
      } else {
        refetch();
      }
    } catch (err) {
      Alert.alert('خطا', getApiErrorMessage(err));
    } finally {
      setPaying(false);
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <ScreenHeader title="جزئیات سفارش" />
        <LoadingView />
      </ScreenContainer>
    );
  }

  if (isError || !order) {
    return (
      <ScreenContainer>
        <ScreenHeader title="جزئیات سفارش" />
        <ErrorView message="اطلاعات سفارش یافت نشد." onRetry={refetch} />
      </ScreenContainer>
    );
  }

  const isPaid =
    order.paymentStatus?.toLowerCase() === 'paid' ||
    order.paymentStatus?.toLowerCase() === 'success' ||
    ['processing', 'shipped', 'delivered', 'completed', 'paid'].includes(
      order.status.toLowerCase()
    );

  const items = order.items ?? [];
  const totalAmount = order.totalAmount ?? order.total ?? 0;

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScreenHeader
        title={`سفارش ${toPersianDigits(order.orderNumber || order.id.slice(0, 8))}`}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Status Summary */}
        <View style={styles.card}>
          <View style={styles.row}>
            <AppText color={colors.textMuted} style={styles.label}>
              وضعیت سفارش
            </AppText>
            <AppText weight="bold" style={styles.val}>
              {order.status}
            </AppText>
          </View>
          <View style={styles.row}>
            <AppText color={colors.textMuted} style={styles.label}>
              وضعیت پرداخت
            </AppText>
            <AppText
              weight="bold"
              color={isPaid ? colors.success : colors.warning}
              style={styles.val}
            >
              {isPaid ? 'پرداخت شده' : 'در انتظار پرداخت'}
            </AppText>
          </View>
          {order.trackId ? (
            <View style={styles.row}>
              <AppText color={colors.textMuted} style={styles.label}>
                کد رهگیری زیبال
              </AppText>
              <AppText weight="medium" style={styles.val}>
                {toPersianDigits(order.trackId)}
              </AppText>
            </View>
          ) : null}
        </View>

        {/* Address */}
        {order.address ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MapPin color={colors.primary} size={17} />
              <AppText weight="bold" style={styles.cardTitle}>
                آدرس تحویل
              </AppText>
            </View>
            <AppText color={colors.textSecondary} style={styles.addressText}>
              {[
                order.address.recipientName || order.address.fullName,
                order.address.province,
                order.address.city,
                order.address.address || order.address.street,
              ]
                .filter(Boolean)
                .join('، ')}
            </AppText>
          </View>
        ) : null}

        {/* Items */}
        {items.length > 0 ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Package color={colors.primary} size={17} />
              <AppText weight="bold" style={styles.cardTitle}>
                اقلام سفارش
              </AppText>
            </View>
            {items.map((item, idx) => {
              const title =
                item.title || item.name || item.product?.name || item.product?.title || 'کالا';
              const price = item.totalPrice ?? (item.price ?? item.unitPrice ?? 0) * item.quantity;
              return (
                <View key={item.id || idx} style={styles.itemRow}>
                  <View style={styles.itemInfo}>
                    <AppText weight="medium" style={styles.itemTitle} numberOfLines={2}>
                      {title}
                    </AppText>
                    <AppText color={colors.textMuted} style={styles.itemQty}>
                      تعداد: {toPersianDigits(item.quantity)}
                    </AppText>
                  </View>
                  <AppText weight="bold" style={styles.itemPrice}>
                    {formatToman(price)}
                  </AppText>
                </View>
              );
            })}
          </View>
        ) : null}

        {/* Cost */}
        <View style={styles.card}>
          <View style={styles.row}>
            <AppText weight="bold" style={styles.totalLabel}>
              مبلغ کل سفارش
            </AppText>
            <AppText weight="extraBold" color={colors.primary} style={styles.totalVal}>
              {formatToman(totalAmount)}
            </AppText>
          </View>
        </View>
      </ScrollView>

      {!isPaid ? (
        <View style={styles.footer}>
          <Button
            title="پرداخت آنلاین سفارش"
            loading={paying}
            onPress={handlePayNow}
          />
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  cardTitle: {
    fontSize: 15,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
  },
  val: {
    fontSize: 13,
  },
  addressText: {
    fontSize: 13,
    lineHeight: 21,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    gap: spacing.md,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemTitle: {
    fontSize: 13,
  },
  itemQty: {
    fontSize: 11,
  },
  itemPrice: {
    fontSize: 13,
  },
  totalLabel: {
    fontSize: 14,
  },
  totalVal: {
    fontSize: 16,
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.lg,
  },
});
