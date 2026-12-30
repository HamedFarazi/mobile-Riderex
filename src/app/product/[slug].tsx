import { useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bike, CheckCircle2, Package, ShieldCheck, XCircle } from 'lucide-react-native';

import { cartApi } from '@/api/cart.api';
import { getApiErrorMessage } from '@/api/client';
import { catalogApi } from '@/api/catalog.api';
import { useAuthStore } from '@/stores/auth.store';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ErrorView, LoadingView } from '@/components/ui/StateViews';
import { formatToman, toPersianDigits } from '@/utils/format';
import { getProductImages, getProductPricing, isProductAvailable } from '@/utils/media';
import { colors, radii, spacing } from '@/theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const [activeSlide, setActiveSlide] = useState(0);
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: product, isLoading, isError, refetch } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => catalogApi.getProductBySlug(slug),
    enabled: Boolean(slug),
  });

  const addToCartMutation = useMutation({
    mutationFn: (productId: string) => cartApi.addItem(productId, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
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
        label: s.label || s.name || s.key || '',
        value: String(s.value ?? ''),
      }))
    : product.specifications && typeof product.specifications === 'object'
      ? Object.entries(product.specifications).map(([k, v]) => ({
          label: k,
          value: String(v),
        }))
      : [];

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScreenHeader title={title} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Image Gallery */}
        <View style={styles.galleryWrapper}>
          {images.length > 0 ? (
            <>
              <FlatList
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
                  <Image
                    source={{ uri: item }}
                    style={styles.galleryImage}
                    contentFit="contain"
                  />
                )}
              />
              {images.length > 1 ? (
                <View style={styles.dotsRow}>
                  {images.map((_, idx) => (
                    <View
                      key={idx}
                      style={[styles.dot, idx === activeSlide && styles.dotActive]}
                    />
                  ))}
                </View>
              ) : null}
            </>
          ) : (
            <View style={styles.imagePlaceholder}>
              <Package color={colors.textMuted} size={48} />
            </View>
          )}
        </View>

        <View style={styles.detailsBody}>
          {/* Meta Badges */}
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
          </View>

          <AppText weight="bold" style={styles.title}>
            {title}
          </AppText>

          <View style={styles.stockRow}>
            {available ? (
              <View style={styles.statusInStock}>
                <CheckCircle2 color={colors.success} size={16} />
                <AppText weight="medium" color={colors.success} style={styles.statusText}>
                  موجود در انبار رایدرکس
                </AppText>
              </View>
            ) : (
              <View style={styles.statusOutStock}>
                <XCircle color={colors.danger} size={16} />
                <AppText weight="medium" color={colors.danger} style={styles.statusText}>
                  ناموجود
                </AppText>
              </View>
            )}
            {product.sku ? (
              <AppText color={colors.textMuted} style={styles.skuText}>
                کد: {product.sku}
              </AppText>
            ) : null}
          </View>

          {/* Compatible Motorcycle Models */}
          {models.length > 0 ? (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Bike color={colors.primary} size={18} />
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

          {/* Description */}
          {product.description || product.shortDescription ? (
            <View style={styles.card}>
              <AppText weight="bold" style={styles.cardTitle}>
                توضیحات محصول
              </AppText>
              <AppText color={colors.textSecondary} style={styles.description}>
                {(product.description || product.shortDescription || '').replace(/<[^>]+>/g, '')}
              </AppText>
            </View>
          ) : null}

          {/* Specifications */}
          {specsList.length > 0 ? (
            <View style={styles.card}>
              <AppText weight="bold" style={styles.cardTitle}>
                مشخصات فنی
              </AppText>
              <View style={styles.specsList}>
                {specsList.map((spec, idx) => (
                  <View key={idx} style={styles.specRow}>
                    <AppText color={colors.textMuted} style={styles.specLabel}>
                      {spec.label}
                    </AppText>
                    <AppText weight="medium" style={styles.specValue}>
                      {spec.value}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.guaranteeBox}>
            <ShieldCheck color={colors.success} size={18} />
            <AppText color={colors.textSecondary} style={styles.guaranteeText}>
              تضمین اصالت کالا و ارسال سریع به سراسر کشور
            </AppText>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Add-to-Cart Bar */}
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
          <AppText weight="extraBold" color={colors.primary} style={styles.finalPrice}>
            {available ? formatToman(finalPrice) : 'ناموجود'}
          </AppText>
        </View>

        <Button
          title={available ? 'افزودن به سبد خرید' : 'ناموجود'}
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
            addToCartMutation.mutate(product.id);
          }}
          style={styles.addBtn}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  galleryWrapper: {
    width: SCREEN_WIDTH,
    height: 300,
    backgroundColor: colors.surface,
    position: 'relative',
  },
  galleryImage: {
    width: SCREEN_WIDTH,
    height: 300,
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    position: 'absolute',
    bottom: spacing.md,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.textMuted,
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.primary,
  },
  detailsBody: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaPill: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  metaPillText: {
    fontSize: 11,
  },
  title: {
    fontSize: 18,
    lineHeight: 28,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusInStock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusOutStock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 13,
  },
  skuText: {
    fontSize: 12,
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
    gap: spacing.sm,
  },
  cardTitle: {
    fontSize: 15,
  },
  modelsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  modelTag: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
  modelTagText: {
    fontSize: 12,
  },
  description: {
    fontSize: 13,
    lineHeight: 23,
  },
  specsList: {
    gap: spacing.sm,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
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
    fontSize: 16,
  },
  addBtn: {
    flex: 1,
  },
});
