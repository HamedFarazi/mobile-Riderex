import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, CreditCard, MapPin, Package, Plus, Store, Truck } from 'lucide-react-native';

import { cartApi } from '@/api/cart.api';
import { getApiErrorMessage } from '@/api/client';
import { ordersApi } from '@/api/orders.api';
import { generateIdempotencyKey, paymentApi } from '@/api/payment.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ErrorView, LoadingView } from '@/components/ui/StateViews';
import { PAYMENT_DEEP_LINK_URI } from '@/config/constants';
import { formatToman, toPersianDigits } from '@/utils/format';
import { getProductImages, getProductPricing } from '@/utils/media';
import { colors, radii, spacing } from '@/theme/tokens';

type ShippingMethod = 'delivery' | 'pickup';

export default function CheckoutScreen() {
  const queryClient = useQueryClient();
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('delivery');
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const addressesQuery = useQuery({
    queryKey: ['addresses'],
    queryFn: ordersApi.getAddresses,
  });

  const addresses = addressesQuery.data ?? [];

  useEffect(() => {
    if (!selectedAddressId && addresses.length > 0) {
      const def = addresses.find((a) => a.isDefault) ?? addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  const previewQuery = useQuery({
    queryKey: ['checkout', 'preview', selectedAddressId],
    queryFn: () =>
      cartApi.previewCheckout({
        addressId: selectedAddressId ?? undefined,
      }),
    enabled: Boolean(selectedAddressId),
  });

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
  });

  const handlePlaceOrderAndPay = async () => {
    if (!selectedAddressId) {
      Alert.alert('انتخاب آدرس', 'لطفاً ابتدا یک آدرس برای ارسال سفارش انتخاب یا ثبت کنید.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await cartApi.createOrder({
        addressId: selectedAddressId,
        note: note.trim() || undefined,
      });

      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });

      const idempotencyKey = generateIdempotencyKey(`order-${order.id}`);
      const { paymentUrl, trackId } = await paymentApi.initiateOrderPayment(
        order.id,
        idempotencyKey
      );

      if (!paymentUrl) {
        throw new Error('لینک درگاه پرداخت دریافت نشد.');
      }

      const authResult = await WebBrowser.openAuthSessionAsync(
        paymentUrl,
        PAYMENT_DEEP_LINK_URI
      );

      if (authResult.type === 'success' && authResult.url) {
        const parsed = Linking.parse(authResult.url);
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
        router.replace({
          pathname: '/payment/result',
          params: {
            orderId: order.id,
            status: 'pending',
            trackId: trackId ?? '',
          },
        });
      }
    } catch (err) {
      Alert.alert('خطا در ثبت سفارش', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const subtotal =
    previewQuery.data?.subtotal ?? cartQuery.data?.subtotal ?? 0;
  const shippingCost =
    previewQuery.data?.shippingCost ?? cartQuery.data?.shippingCost ?? 0;
  const discountAmount =
    previewQuery.data?.discountAmount ?? cartQuery.data?.discountAmount ?? 0;
  const totalAmount =
    previewQuery.data?.totalAmount ??
    previewQuery.data?.total ??
    cartQuery.data?.totalAmount ??
    cartQuery.data?.total ??
    0;

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScreenHeader title="تکمیل خرید و پرداخت" />

      {addressesQuery.isLoading ? (
        <LoadingView />
      ) : addressesQuery.isError ? (
        <ErrorView onRetry={() => addressesQuery.refetch()} />
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            {/* Cart Items Mini Preview (Figma Checkout style) */}
            {(cartQuery.data?.items ?? []).length > 0 ? (
              <View style={styles.itemsStrip}>
                {(cartQuery.data?.items ?? []).map((item) => {
                  const thumb = item.product ? getProductImages(item.product)[0] : null;
                  const unitPrice =
                    item.unitPrice ??
                    item.price ??
                    (item.product ? getProductPricing(item.product).finalPrice : 0);
                  return (
                    <View key={item.id} style={styles.miniItemRow}>
                      {thumb ? (
                        <Image source={{ uri: thumb }} style={styles.miniThumb} contentFit="cover" />
                      ) : (
                        <View style={styles.miniThumbPlaceholder}>
                          <Package color={colors.textMuted} size={18} />
                        </View>
                      )}
                      <View style={styles.miniInfo}>
                        <AppText weight="bold" style={styles.miniTitle} numberOfLines={1}>
                          {item.product?.name || item.product?.title || 'محصول رایدرکس'}
                        </AppText>
                        <AppText color={colors.textSecondary} style={styles.miniMeta}>
                          {toPersianDigits(item.quantity)} عدد • {formatToman(unitPrice * item.quantity)}
                        </AppText>
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {/* Shipping Method Segmented Control (Figma-inspired) */}
            <View style={styles.segmentSection}>
              <AppText weight="bold" style={styles.sectionTitle}>
                روش ارسال
              </AppText>
              <View style={styles.segmentedControl}>
                <Pressable
                  onPress={() => setShippingMethod('delivery')}
                  style={[
                    styles.segmentBtn,
                    shippingMethod === 'delivery' && styles.segmentBtnActive,
                  ]}
                >
                  <Truck
                    color={
                      shippingMethod === 'delivery'
                        ? colors.textOnPrimary
                        : colors.textSecondary
                    }
                    size={16}
                  />
                  <AppText
                    weight={shippingMethod === 'delivery' ? 'bold' : 'medium'}
                    color={
                      shippingMethod === 'delivery'
                        ? colors.textOnPrimary
                        : colors.textSecondary
                    }
                    style={styles.segmentText}
                  >
                    ارسال به آدرس
                  </AppText>
                </Pressable>

                <Pressable
                  onPress={() => setShippingMethod('pickup')}
                  style={[
                    styles.segmentBtn,
                    shippingMethod === 'pickup' && styles.segmentBtnActive,
                  ]}
                >
                  <Store
                    color={
                      shippingMethod === 'pickup'
                        ? colors.textOnPrimary
                        : colors.textSecondary
                    }
                    size={16}
                  />
                  <AppText
                    weight={shippingMethod === 'pickup' ? 'bold' : 'medium'}
                    color={
                      shippingMethod === 'pickup'
                        ? colors.textOnPrimary
                        : colors.textSecondary
                    }
                    style={styles.segmentText}
                  >
                    تحویل حضوری
                  </AppText>
                </Pressable>
              </View>
            </View>

            {shippingMethod === 'pickup' ? (
              <View style={styles.pickupCard}>
                <Store color={colors.primary} size={20} />
                <View style={styles.pickupInfo}>
                  <AppText weight="bold" style={styles.pickupTitle}>
                    تحویل حضوری در فروشگاه رایدرکس
                  </AppText>
                  <AppText color={colors.textSecondary} style={styles.pickupDesc}>
                    سفارش شما بدون هزینه ارسال آماده تحویل حضوری خواهد بود. (آدرس انتخابی زیر جهت ثبت فاکتور استفاده می‌شود.)
                  </AppText>
                </View>
              </View>
            ) : null}

            {/* Address Selection */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <MapPin color={colors.primary} size={18} />
                <AppText weight="bold" style={styles.sectionTitle}>
                  آدرس تحویل سفارش
                </AppText>
              </View>
              <Pressable
                onPress={() => router.push('/checkout/addresses')}
                style={styles.manageLink}
              >
                <Plus color={colors.primary} size={14} />
                <AppText weight="medium" color={colors.primary} style={styles.manageText}>
                  مدیریت / افزودن
                </AppText>
              </Pressable>
            </View>

            {addresses.length === 0 ? (
              <Pressable
                onPress={() => router.push('/checkout/addresses')}
                style={styles.emptyAddressCard}
              >
                <Plus color={colors.primary} size={22} />
                <AppText weight="bold" color={colors.primary} style={styles.emptyAddressText}>
                  افزودن اولین آدرس تحویل
                </AppText>
              </Pressable>
            ) : (
              <View style={styles.addressList}>
                {addresses.map((addr) => {
                  const selected = addr.id === selectedAddressId;
                  return (
                    <Pressable
                      key={addr.id}
                      onPress={() => setSelectedAddressId(addr.id)}
                      style={[
                        styles.addressCard,
                        selected && styles.addressCardSelected,
                      ]}
                    >
                      <View style={styles.addressTop}>
                        <AppText weight="bold" style={styles.recipient}>
                          {addr.recipientName || addr.fullName || addr.title || 'گیرنده'}
                        </AppText>
                        {selected ? (
                          <CheckCircle2 color={colors.primary} size={18} />
                        ) : null}
                      </View>
                      <AppText color={colors.textSecondary} style={styles.addressText}>
                        {[addr.province, addr.city, addr.address || addr.street]
                          .filter(Boolean)
                          .join('، ')}
                      </AppText>
                      {addr.phone ? (
                        <AppText color={colors.textMuted} style={styles.phoneText}>
                          {toPersianDigits(addr.phone)}
                        </AppText>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* Order Note */}
            <Input
              label="توضیحات سفارش (اختیاری)"
              placeholder="توضیحات برای ارسال یا بسته‌بندی..."
              value={note}
              onChangeText={setNote}
            />

            {/* Cost Summary */}
            <View style={styles.summaryCard}>
              <AppText weight="bold" style={styles.summaryTitle}>
                خلاصه پرداخت
              </AppText>

              <View style={styles.summaryRow}>
                <AppText color={colors.textSecondary} style={styles.summaryLabel}>
                  جمع کل کالاها
                </AppText>
                <AppText weight="medium" style={styles.summaryVal}>
                  {formatToman(subtotal)}
                </AppText>
              </View>

              <View style={styles.summaryRow}>
                <AppText color={colors.textSecondary} style={styles.summaryLabel}>
                  هزینه ارسال
                </AppText>
                <AppText weight="medium" style={styles.summaryVal}>
                  {shippingCost > 0 ? formatToman(shippingCost) : 'پس‌کرایه / رایگان'}
                </AppText>
              </View>

              {discountAmount > 0 ? (
                <View style={styles.summaryRow}>
                  <AppText color={colors.success} style={styles.summaryLabel}>
                    تخفیف
                  </AppText>
                  <AppText weight="medium" color={colors.success} style={styles.summaryVal}>
                    {formatToman(discountAmount)} -
                  </AppText>
                </View>
              ) : null}

              <View style={styles.divider} />

              <View style={styles.summaryRow}>
                <AppText weight="bold" style={styles.payableLabel}>
                  مبلغ قابل پرداخت
                </AppText>
                <AppText weight="extraBold" color={colors.primary} style={styles.payableVal}>
                  {formatToman(totalAmount)}
                </AppText>
              </View>
            </View>

            <View style={styles.gatewayNotice}>
              <CreditCard color={colors.textSecondary} size={18} />
              <AppText color={colors.textSecondary} style={styles.gatewayText}>
                پرداخت امن از طریق درگاه بانکی زیبال انجام و به اپلیکیشن بازگردانده می‌شوید.
              </AppText>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title="ثبت سفارش و پرداخت آنلاین"
              loading={submitting}
              disabled={!selectedAddressId}
              onPress={handlePlaceOrderAndPay}
            />
          </View>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  itemsStrip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  miniItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  miniThumb: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
  },
  miniThumbPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniInfo: {
    flex: 1,
    gap: 2,
  },
  miniTitle: {
    fontSize: 13,
  },
  miniMeta: {
    fontSize: 11,
  },
  segmentSection: {
    gap: spacing.sm,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    height: 42,
    borderRadius: radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    fontSize: 13,
  },
  pickupCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  pickupInfo: {
    flex: 1,
    gap: 3,
  },
  pickupTitle: {
    fontSize: 13,
  },
  pickupDesc: {
    fontSize: 12,
    lineHeight: 19,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: 15,
  },
  manageLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  manageText: {
    fontSize: 12,
  },
  emptyAddressCard: {
    height: 76,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryMuted,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  emptyAddressText: {
    fontSize: 14,
  },
  addressList: {
    gap: spacing.sm,
  },
  addressCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: 4,
  },
  addressCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted,
  },
  addressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recipient: {
    fontSize: 14,
  },
  addressText: {
    fontSize: 12,
    lineHeight: 20,
  },
  phoneText: {
    fontSize: 11,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  summaryTitle: {
    fontSize: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 13,
  },
  summaryVal: {
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSubtle,
  },
  payableLabel: {
    fontSize: 14,
  },
  payableVal: {
    fontSize: 16,
  },
  gatewayNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.md,
    borderRadius: radii.md,
  },
  gatewayText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.lg,
  },
});
