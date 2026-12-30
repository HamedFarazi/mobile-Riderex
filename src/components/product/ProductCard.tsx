import { useState } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Heart, Package } from 'lucide-react-native';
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
  const [liked, setLiked] = useState(false);
  const images = getProductImages(product);
  const coverUrl = images[0] ?? null;
  const { finalPrice, compareAtPrice, discountPercent } = getProductPricing(product);
  const available = isProductAvailable(product);
  const title = product.name || product.title || 'محصول رایدرکس';
  const subLabel =
    product.category?.name ||
    product.category?.title ||
    product.brand?.name ||
    product.brand?.title;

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
          <Image
            source={{ uri: coverUrl }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />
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

        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            setLiked((prev) => !prev);
          }}
          style={styles.heartBtn}
          hitSlop={8}
        >
          <Heart
            color={liked ? colors.primary : colors.textPrimary}
            fill={liked ? colors.primary : 'transparent'}
            size={16}
            strokeWidth={2}
          />
        </Pressable>

        {!available ? (
          <View style={styles.outOfStockOverlay}>
            <AppText weight="bold" color={colors.textPrimary} style={styles.outOfStockText}>
              ناموجود
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        {subLabel ? (
          <AppText color={colors.textMuted} style={styles.subLabel} numberOfLines={1}>
            {subLabel}
          </AppText>
        ) : null}

        <AppText weight="bold" style={styles.title} numberOfLines={2}>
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
            color={available ? colors.textPrimary : colors.textMuted}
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
    backgroundColor: 'rgba(34, 40, 52, 0.90)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.xl,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  imageContainer: {
    aspectRatio: 1.05,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.lg,
    overflow: 'hidden',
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
    fontSize: 10,
  },
  heartBtn: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    width: 30,
    height: 30,
    borderRadius: radii.full,
    backgroundColor: 'rgba(36, 44, 59, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11, 11, 13, 0.68)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    fontSize: 11,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  body: {
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xs,
    gap: 3,
    flex: 1,
    justifyContent: 'space-between',
  },
  subLabel: {
    fontSize: 11,
  },
  title: {
    fontSize: 13,
    lineHeight: 20,
    minHeight: 40,
  },
  priceBlock: {
    marginTop: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  comparePrice: {
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  price: {
    fontSize: 13,
  },
});
