import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Package } from 'lucide-react-native';
import { AppText } from '@/components/ui/AppText';
import { Product } from '@/types/api.types';
import { formatToman, toPersianDigits } from '@/utils/format';
import { getProductImages, getProductPricing, isProductAvailable } from '@/utils/media';
import { colors, radii, spacing } from '@/theme/tokens';

interface ProductCardProps {
  product: Product;
  style?: ViewStyle;
}

export function ProductCard({ product, style }: ProductCardProps) {
  const images = getProductImages(product);
  const coverUrl = images[0] ?? null;
  const { finalPrice, compareAtPrice, discountPercent } = getProductPricing(product);
  const available = isProductAvailable(product);
  const title = product.name || product.title || 'محصول رایدرکس';
  const brandName = product.brand?.name || product.brand?.title;

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/product/[slug]',
          params: { slug: product.slug },
        })
      }
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      <View style={styles.imageContainer}>
        {coverUrl ? (
          <Image source={{ uri: coverUrl }} style={styles.image} contentFit="cover" transition={200} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Package color={colors.textMuted} size={28} />
          </View>
        )}

        {discountPercent ? (
          <View style={styles.discountBadge}>
            <AppText weight="bold" color={colors.textOnPrimary} style={styles.discountText}>
              {toPersianDigits(discountPercent)}٪
            </AppText>
          </View>
        ) : null}

        {!available ? (
          <View style={styles.outOfStockOverlay}>
            <AppText weight="bold" color={colors.textPrimary} style={styles.outOfStockText}>
              ناموجود
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        {brandName ? (
          <AppText color={colors.textMuted} style={styles.brand} numberOfLines={1}>
            {brandName}
          </AppText>
        ) : null}

        <AppText weight="medium" style={styles.title} numberOfLines={2}>
          {title}
        </AppText>

        <View style={styles.priceBlock}>
          {compareAtPrice ? (
            <AppText color={colors.textMuted} style={styles.comparePrice} numberOfLines={1}>
              {formatToman(compareAtPrice, false)}
            </AppText>
          ) : null}
          <AppText
            weight="bold"
            color={available ? colors.primary : colors.textMuted}
            style={styles.price}
            numberOfLines={1}
          >
            {available ? formatToman(finalPrice) : 'ناموجود'}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.88,
  },
  imageContainer: {
    aspectRatio: 1,
    backgroundColor: colors.surfaceElevated,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  discountText: {
    fontSize: 11,
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11, 11, 13, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    fontSize: 12,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  body: {
    padding: spacing.md,
    gap: 4,
    flex: 1,
    justifyContent: 'space-between',
  },
  brand: {
    fontSize: 11,
  },
  title: {
    fontSize: 13,
    lineHeight: 20,
    minHeight: 40,
  },
  priceBlock: {
    marginTop: spacing.xs,
    alignItems: 'flex-end',
  },
  comparePrice: {
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  price: {
    fontSize: 13,
  },
});
