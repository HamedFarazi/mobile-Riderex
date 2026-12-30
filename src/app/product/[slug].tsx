import { useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Bike,
  CheckCircle2,
  Package,
  ShieldCheck,
  XCircle,
} from 'lucide-react-native';

import { cartApi } from '@/api/cart.api';
import { getApiErrorMessage } from '@/api/client';
import { catalogApi } from '@/api/catalog.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { DiagonalBackdrop } from '@/components/ui/DiagonalBackdrop';
import { ErrorView, LoadingView } from '@/components/ui/StateViews';
import { useAuthStore } from '@/stores/auth.store';
import { formatToman, toPersianDigits } from '@/utils/format';
import { getProductImages, getProductPricing, isProductAvailable } from '@/utils/media';
import { colors, radii, spacing } from '@/theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type DetailTab = 'description' | 'specs';

export default function ProductDetailScreen() {
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeTab, setActiveTab] = useState<DetailTab>('description');
  const galleryRef = useRef<FlatList<string>>(null);
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: product, isLoading, isError, refetch } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => catalogApi.getProductBySlug(slug),
    enabled: Boolean(slug),
  });

  const addToCartMutation = useMutation({
    mutationFn: ({ productId, buyNow }: { productId: string; buyNow?: boolean }) =>
      cartApi.addItem(productId, 1).then((cart) => ({ cart, buyNow })),
    onSuccess: ({ buyNow }) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      if (buyNow) {
        router.push('/checkout');
        return;
      }
      Alert.alert('به سبد خرید اضافه شد', 'محصول با موفقیت به سبد خرید شما اضافه شد.', [
        { text: 'ادامه خرید', style: 'cancel' },
        { text: 'مشاهده سبد خرید', onPress: () => router.push('/(tabs)/cart') },
      ]);
    },
    onError: (err) => {
      Alert.alert('خطا', getApiErrorMessage(err));
    },
  });

  if (isLoading) {
    return (
      <ScreenContainer>
        <ScreenHeader title="جزئیات محصول" />
        <LoadingView />
      </ScreenContainer>
    );
  }

  if (isError || !product) {
    return (
      <ScreenContainer>
        <ScreenHeader title="جزئیات محصول" />
        <ErrorView message="اطلاعات این محصول یافت نشد." onRetry={refetch} />
      </ScreenContainer>
    );
  }

  const images = getProductImages(product);
  const { finalPrice, compareAtPrice, discountPercent } = getProductPricing(product);
  const available = isProductAvailable(product);
  const title = product.name || product.title || 'محصول رایدرکس';
  const brandName = product.brand?.name || product.brand?.title;
  const categoryName = product.category?.name || product.category?.title;
  const models = product.motorcycleModels ?? product.compatibleModels ?? [];

  const specsList: Array<{ label: string; value: string }> = Array.isArray(product.specifications)
    ? product.specifications.map((s) => ({
        label: s.specKey || s.label || s.name || s.key || '',
        value: String(s.specValue ?? s.value ?? ''),
      }))
    : product.specifications && typeof product.specifications === 'object'
      ? Object.entries(product.specifications).map(([k, v]) => ({
          label: k,
          value: String(v),
        }))
      : [];

  const displaySku = product.sku || product.variants?.[0]?.sku;

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <DiagonalBackdrop variant="product" />
      {/* Floating Figma-style Top Bar */}
      <View style={styles.floatingHeader}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={styles.backSquareBtn}
          hitSlop={8}
        >
          <ArrowRight color={colors.textOnPrimary} size={19} strokeWidth={2.4} />
        </Pressable>
        <AppText weight="bold" style={styles.headerTitle} numberOfLines={1}>
          {title}
        </AppText>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Image Gallery + Thumbnail Switcher */}
        <View style={styles.gallerySection}>
          <View style={styles.galleryWrapper}>
            {images.length > 0 ? (
              <FlatList
                ref={galleryRef}
                data={images}
                keyExtractor={(uri, idx) => `${uri}-${idx}`}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => {
                  const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                  setActiveSlide(index);
                }}
                renderItem={({ item }) => (
                  <Image source={{ uri: item }} style={styles.galleryImage} contentFit="contain" />
                )}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Package color={colors.textMuted} size={48} />
              </View>
            )}
          </View>

          {images.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbsRow}
            >
              {images.map((uri, idx) => {
                const active = idx === activeSlide;
                return (
                  <Pressable
                    key={`thumb-${idx}`}
                    onPress={() => {
                      setActiveSlide(idx);
                      galleryRef.current?.scrollToIndex({ index: idx, animated: true });
                    }}
                    style={[styles.thumbBox, active && styles.thumbBoxActive]}
                  >
                    <Image source={{ uri }} style={styles.thumbImg} contentFit="cover" />
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}
        </View>

        {/* Rounded-Top Bottom Sheet */}
        <View style={styles.sheet}>
          {/* Description / Specification Pill Toggle (Figma-inspired) */}
          <View style={styles.tabSwitch}>
            <Pressable
              onPress={() => setActiveTab('description')}
              style={[
                styles.tabBtn,
                activeTab === 'description' && styles.tabBtnActive,
              ]}
            >
              <AppText
                weight={activeTab === 'description' ? 'bold' : 'medium'}
                color={activeTab === 'description' ? colors.primary : colors.textSecondary}
                style={styles.tabBtnText}
              >
                توضیحات
              </AppText>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('specs')}
              style={[
                styles.tabBtn,
                activeTab === 'specs' && styles.tabBtnActive,
              ]}
            >
              <AppText
                weight={activeTab === 'specs' ? 'bold' : 'medium'}
                color={activeTab === 'specs' ? colors.primary : colors.textSecondary}
                style={styles.tabBtnText}
              >
                مشخصات فنی
              </AppText>
            </Pressable>
          </View>

          <AppText weight="bold" style={styles.title}>
            {title}
          </AppText>

          <View style={styles.metaRow}>
            {brandName ? (
              <View style={styles.metaPill}>
                <AppText color={colors.textSecondary} style={styles.metaPillText}>
                  برند: {brandName}
                </AppText>
              </View>
            ) : null}
            {categoryName ? (
              <View style={styles.metaPill}>
                <AppText color={colors.textSecondary} style={styles.metaPillText}>
                  {categoryName}
                </AppText>
              </View>
            ) : null}
            <View style={styles.stockPill}>
              {available ? (
                <CheckCircle2 color={colors.success} size={14} />
              ) : (
                <XCircle color={colors.danger} size={14} />
              )}
              <AppText
                weight="medium"
                color={available ? colors.success : colors.danger}
                style={styles.metaPillText}
              >
                {available ? 'موجود در انبار' : 'ناموجود'}
              </AppText>
            </View>
          </View>

          {activeTab === 'description' ? (
            <View style={styles.tabContent}>
              {product.description || product.shortDescription ? (
                <AppText color={colors.textSecondary} style={styles.description}>
                  {(product.description || product.shortDescription || '').replace(/<[^>]+>/g, '')}
                </AppText>
              ) : (
                <AppText color={colors.textMuted} style={styles.description}>
                  توضیحات تکمیلی برای این محصول ثبت نشده است.
                </AppText>
              )}

              {models.length > 0 ? (
                <View style={styles.modelsBox}>
                  <View style={styles.cardHeader}>
                    <Bike color={colors.primary} size={17} />
                    <AppText weight="bold" style={styles.cardTitle}>
                      موتورسیکلت‌های سازگار
                    </AppText>
                  </View>
                  <View style={styles.modelsWrap}>
                    {models.map((m, idx) => (
                      <View key={m.id || idx} style={styles.modelTag}>
                        <AppText color={colors.textPrimary} style={styles.modelTagText}>
                          {m.name || m.title}
                        </AppText>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}
            </View>
          ) : (
            <View style={styles.tabContent}>
              {displaySku ? (
                <View style={styles.specRow}>
                  <AppText color={colors.textMuted} style={styles.specLabel}>
                    کد فنی (SKU)
                  </AppText>
                  <AppText weight="medium" style={styles.specValue}>
                    {displaySku}
                  </AppText>
                </View>
              ) : null}
              {specsList.length > 0 ? (
                specsList.map((spec, idx) => (
                  <View key={idx} style={styles.specRow}>
                    <AppText color={colors.textMuted} style={styles.specLabel}>
                      {spec.label}
                    </AppText>
                    <AppText weight="medium" style={styles.specValue}>
                      {spec.value}
                    </AppText>
                  </View>
                ))
              ) : (
                <AppText color={colors.textMuted} style={styles.description}>
                  مشخصات فنی مجزا برای این کالا ثبت نشده است.
                </AppText>
              )}
            </View>
          )}

          <View style={styles.guaranteeBox}>
            <ShieldCheck color={colors.success} size={18} />
            <AppText color={colors.textSecondary} style={styles.guaranteeText}>
              تضمین اصالت کالا و ارسال سریع به سراسر کشور
            </AppText>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar (Figma dual actions: Add to Cart + Buy Now) */}
      <View style={styles.bottomBar}>
        <View style={styles.priceColumn}>
          {compareAtPrice ? (
            <View style={styles.discountRow}>
              <AppText color={colors.textMuted} style={styles.comparePrice}>
                {formatToman(compareAtPrice, false)}
              </AppText>
              {discountPercent ? (
                <View style={styles.discountChip}>
                  <AppText weight="bold" color={colors.textOnPrimary} style={styles.discountChipText}>
                    {toPersianDigits(discountPercent)}٪
                  </AppText>
                </View>
              ) : null}
            </View>
          ) : null}
          <AppText weight="extraBold" color={colors.textPrimary} style={styles.finalPrice}>
            {available ? formatToman(finalPrice) : 'ناموجود'}
          </AppText>
        </View>

        <View style={styles.actionBtns}>
          <Button
            title="افزودن به سبد"
            variant="secondary"
            disabled={!available}
            loading={addToCartMutation.isPending}
            onPress={() => {
              if (!isAuthenticated) {
                Alert.alert(
                  'نیاز به ورود',
                  'برای افزودن محصول به سبد خرید ابتدا وارد حساب کاربری خود شوید.',
                  [
                    { text: 'انصراف', style: 'cancel' },
                    { text: 'ورود به حساب', onPress: () => router.push('/auth/login') },
                  ]
                );
                return;
              }
              addToCartMutation.mutate({ productId: product.id, buyNow: false });
            }}
            style={styles.cartBtn}
          />
          <Button
            title={available ? 'خرید فوری' : 'ناموجود'}
            disabled={!available}
            loading={addToCartMutation.isPending}
            onPress={() => {
              if (!isAuthenticated) {
                Alert.alert(
                  'نیاز به ورود',
                  'برای خرید محصول ابتدا وارد حساب کاربری خود شوید.',
                  [
                    { text: 'انصراف', style: 'cancel' },
                    { text: 'ورود به حساب', onPress: () => router.push('/auth/login') },
                  ]
                );
                return;
              }
              addToCartMutation.mutate({ productId: product.id, buyNow: true });
            }}
            style={styles.buyBtn}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  floatingHeader: {
    height: 58,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  backSquareBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTitle: {
    flex: 1,
    fontSize: 15,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    flexGrow: 1,
  },
  gallerySection: {
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  galleryWrapper: {
    width: SCREEN_WIDTH,
    height: 240,
    position: 'relative',
  },
  galleryImage: {
    width: SCREEN_WIDTH,
    height: 240,
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbsRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  thumbBox: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  thumbBoxActive: {
    borderColor: colors.primary,
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  tabSwitch: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  tabBtn: {
    flex: 1,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryMuted,
  },
  tabBtnText: {
    fontSize: 13,
  },
  title: {
    fontSize: 18,
    lineHeight: 28,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaPill: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  stockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  metaPillText: {
    fontSize: 11,
  },
  tabContent: {
    gap: spacing.md,
  },
  description: {
    fontSize: 13,
    lineHeight: 24,
  },
  modelsBox: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  cardTitle: {
    fontSize: 14,
  },
  modelsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  modelTag: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.md,
  },
  modelTagText: {
    fontSize: 12,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  specLabel: {
    fontSize: 12,
  },
  specValue: {
    fontSize: 12,
  },
  guaranteeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.successMuted,
    padding: spacing.md,
    borderRadius: radii.md,
  },
  guaranteeText: {
    fontSize: 12,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  priceColumn: {
    gap: 2,
  },
  discountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  comparePrice: {
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  discountChip: {
    backgroundColor: colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radii.full,
  },
  discountChipText: {
    fontSize: 10,
  },
  finalPrice: {
    fontSize: 15,
  },
  actionBtns: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cartBtn: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  buyBtn: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
});
