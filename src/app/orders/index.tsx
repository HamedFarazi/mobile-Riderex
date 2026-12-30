import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, Package } from 'lucide-react-native';

import { ordersApi } from '@/api/orders.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { formatToman, toPersianDigits } from '@/utils/format';
import { colors, radii, spacing } from '@/theme/tokens';

function getOrderStatusMeta(status?: string): { label: string; color: string; bg: string } {
  const s = (status || '').toLowerCase();
  if (s === 'delivered' || s === 'completed') {
    return { label: 'تحویل شده', color: colors.success, bg: colors.successMuted };
  }
  if (s === 'shipped' || s === 'sent') {
    return { label: 'ارسال شده', color: colors.info, bg: 'rgba(59, 130, 246, 0.15)' };
  }
  if (s === 'processing' || s === 'paid' || s === 'confirmed') {
    return { label: 'در حال پردازش', color: colors.warning, bg: colors.warningMuted };
  }
  if (s === 'cancelled' || s === 'canceled' || s === 'failed') {
    return { label: 'لغو شده', color: colors.danger, bg: colors.dangerMuted };
  }
  return { label: 'در انتظار پرداخت', color: colors.textSecondary, bg: colors.surfaceElevated };
}

export default function OrdersListScreen() {
  const ordersQuery = useQuery({
    queryKey: ['orders'],
    queryFn: ordersApi.getOrders,
  });

  const orders = ordersQuery.data ?? [];

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScreenHeader title="سفارش‌های من" />

      {ordersQuery.isLoading ? (
        <LoadingView />
      ) : ordersQuery.isError ? (
        <ErrorView onRetry={() => ordersQuery.refetch()} />
      ) : orders.length === 0 ? (
        <EmptyView
          title="هنوز سفارشی ثبت نکرده‌اید"
          description="سفارش‌های ثبت‌شده شما در اینجا نمایش داده می‌شوند."
        />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshing={ordersQuery.isRefetching}
          onRefresh={() => ordersQuery.refetch()}
          renderItem={({ item }) => {
            const statusMeta = getOrderStatusMeta(item.status);
            const total = item.totalAmount ?? item.total ?? 0;

            return (
              <Pressable
                onPress={() =>
                  router.push({ pathname: '/orders/[id]', params: { id: item.id } })
                }
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.topRow}>
                  <View style={styles.orderIdRow}>
                    <Package color={colors.primary} size={17} />
                    <AppText weight="bold" style={styles.orderNumber}>
                      سفارش {toPersianDigits(item.orderNumber || item.id.slice(0, 8))}
                    </AppText>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusMeta.bg }]}>
                    <AppText weight="bold" color={statusMeta.color} style={styles.statusText}>
                      {statusMeta.label}
                    </AppText>
                  </View>
                </View>

                <View style={styles.bottomRow}>
                  <AppText weight="bold" color={colors.primary} style={styles.totalText}>
                    {formatToman(total)}
                  </AppText>
                  <View style={styles.detailLink}>
                    <AppText color={colors.textSecondary} style={styles.detailText}>
                      جزئیات
                    </AppText>
                    <ChevronLeft color={colors.textSecondary} size={15} />
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  orderNumber: {
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  statusText: {
    fontSize: 11,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  totalText: {
    fontSize: 14,
  },
  detailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  detailText: {
    fontSize: 12,
  },
});
