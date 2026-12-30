import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Minus, Package, Plus, ShoppingBag, Trash2 } from 'lucide-react-native';

import { cartApi } from '@/api/cart.api';
import { getApiErrorMessage } from '@/api/client';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { useAuthStore } from '@/stores/auth.store';
import { CartItem } from '@/types/api.types';
import { formatToman, toPersianDigits } from '@/utils/format';
import { getProductImages, getProductPricing } from '@/utils/media';
import { colors, radii, spacing } from '@/theme/tokens';

export default function CartScreen() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const queryClient = useQueryClient();

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
    enabled: isAuthenticated,
  });

  const updateQtyMutation = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      cartApi.updateItemQuantity(itemId, quantity),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(['cart'], updatedCart);
    },
    onError: (err) => Alert.alert('خطا', getApiErrorMessage(err)),
  });

  const removeMutation = useMutation({
    mutationFn: (itemId: string) => cartApi.removeItem(itemId),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(['cart'], updatedCart);
    },
    onError: (err) => Alert.alert('خطا', getApiErrorMessage(err)),
  });

  if (!isAuthenticated) {
    return (
      <ScreenContainer>
        <View style={styles.header}>
          <AppText weight="bold" style={styles.pageTitle}>
            سبد خرید
          </AppText>
        </View>
        <View style={styles.guestWrap}>
          <View style={styles.iconCircle}>
            <ShoppingBag color={colors.primary} size={28} />
          </View>
          <AppText weight="bold" style={styles.guestTitle}>
            وارد حساب کاربری شوید
          </AppText>
          <AppText color={colors.textSecondary} style={styles.guestDesc}>
            برای مشاهده و مدیریت سبد خرید خود ابتدا وارد حساب رایدرکس شوید.
          </AppText>
          <Button
            title="ورود یا ثبت‌نام"
            onPress={() => router.push('/auth/login')}
            style={styles.guestBtn}
          />
        </View>
      </ScreenContainer>
    );
  }

  const cart = cartQuery.data;
  const items = cart?.items ?? [];
  const totalAmount = cart?.totalAmount ?? cart?.total ?? cart?.subtotal ?? 0;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <AppText weight="bold" style={styles.pageTitle}>
          سبد خرید
        </AppText>
        {items.length > 0 ? (
          <AppText color={colors.textSecondary} style={styles.countText}>
            {toPersianDigits(cart?.itemCount ?? items.length)} کالا
          </AppText>
        ) : null}
      </View>

      {cartQuery.isLoading ? (
        <LoadingView />
      ) : cartQuery.isError ? (
        <ErrorView onRetry={() => cartQuery.refetch()} />
      ) : items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <EmptyView
            title="سبد خرید شما خالی است"
            description="قطعات مورد نیاز موتورسیکلت خود را از فروشگاه انتخاب کنید."
          />
          <Button
            title="مشاهده محصولات"
            onPress={() => router.push('/catalog/products')}
            style={styles.browseBtn}
          />
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshing={cartQuery.isRefetching}
            onRefresh={() => cartQuery.refetch()}
            renderItem={({ item }) => (
              <CartItemRow
                item={item}
                busy={updateQtyMutation.isPending || removeMutation.isPending}
                onIncrement={() =>
                  updateQtyMutation.mutate({ itemId: item.id, quantity: item.quantity + 1 })
                }
                onDecrement={() => {
                  if (item.quantity <= 1) {
                    removeMutation.mutate(item.id);
                  } else {
                    updateQtyMutation.mutate({ itemId: item.id, quantity: item.quantity - 1 });
                  }
                }}
                onRemove={() => removeMutation.mutate(item.id)}
              />
            )}
          />

          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <AppText color={colors.textSecondary} style={styles.totalLabel}>
                جمع سبد خرید:
              </AppText>
              <AppText weight="extraBold" color={colors.primary} style={styles.totalValue}>
                {formatToman(totalAmount)}
              </AppText>
            </View>
            <Button
              title="ادامه فرآیند خرید"
              onPress={() => router.push('/checkout')}
            />
          </View>
        </>
      )}
    </ScreenContainer>
  );
}

function CartItemRow({
  item,
  busy,
  onIncrement,
  onDecrement,
  onRemove,
}: {
  item: CartItem;
  busy: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
}) {
  const product = item.product;
  const images = product ? getProductImages(product) : [];
  const thumb = images[0] ?? null;
  const title = product?.name || product?.title || 'محصول رایدرکس';
  const unitPrice =
    item.unitPrice ??
    item.price ??
    (product ? getProductPricing(product).finalPrice : 0);
  const lineTotal = item.totalPrice ?? unitPrice * item.quantity;

  return (
    <View style={styles.itemCard}>
      <Pressable
        onPress={() => {
          if (product?.slug) {
            router.push({ pathname: '/product/[slug]', params: { slug: product.slug } });
          }
        }}
        style={styles.itemTop}
      >
        {thumb ? (
          <Image source={{ uri: thumb }} style={styles.itemImage} contentFit="cover" />
        ) : (
          <View style={styles.itemImagePlaceholder}>
            <Package color={colors.textMuted} size={22} />
          </View>
        )}

        <View style={styles.itemInfo}>
          <AppText weight="medium" style={styles.itemTitle} numberOfLines={2}>
            {title}
          </AppText>
          <AppText weight="bold" color={colors.primary} style={styles.itemPrice}>
            {formatToman(lineTotal)}
          </AppText>
        </View>

        <Pressable onPress={onRemove} disabled={busy} hitSlop={8} style={styles.trashBtn}>
          <Trash2 color={colors.danger} size={18} />
        </Pressable>
      </Pressable>

      <View style={styles.qtyRow}>
        <AppText color={colors.textMuted} style={styles.unitPriceText}>
          قیمت واحد: {formatToman(unitPrice)}
        </AppText>

        <View style={styles.qtyControls}>
          <Pressable onPress={onIncrement} disabled={busy} style={styles.qtyBtnPlus}>
            <Plus color={colors.textOnPrimary} size={14} strokeWidth={2.5} />
          </Pressable>
          <AppText weight="bold" style={styles.qtyValue}>
            {toPersianDigits(item.quantity)}
          </AppText>
          <Pressable onPress={onDecrement} disabled={busy} style={styles.qtyBtnMinus}>
            <Minus color={colors.textPrimary} size={14} strokeWidth={2.5} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  pageTitle: {
    fontSize: 20,
  },
  countText: {
    fontSize: 13,
  },
  guestWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: radii.full,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTitle: {
    fontSize: 17,
  },
  guestDesc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 21,
  },
  guestBtn: {
    width: '100%',
    marginTop: spacing.xs,
  },
  emptyWrap: {
    flex: 1,
    paddingBottom: spacing.xxxl,
  },
  browseBtn: {
    marginHorizontal: spacing.xxl,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  itemCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  itemImage: {
    width: 68,
    height: 68,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
  },
  itemImagePlaceholder: {
    width: 68,
    height: 68,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
    gap: 6,
  },
  itemTitle: {
    fontSize: 13,
    lineHeight: 20,
  },
  itemPrice: {
    fontSize: 14,
  },
  trashBtn: {
    padding: 4,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  unitPriceText: {
    fontSize: 11,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: 4,
  },
  qtyBtnPlus: {
    width: 26,
    height: 26,
    borderRadius: radii.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnMinus: {
    width: 26,
    height: 26,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    fontSize: 14,
    minWidth: 20,
    textAlign: 'center',
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 13,
  },
  totalValue: {
    fontSize: 17,
  },
});
