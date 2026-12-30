import { useCallback, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';
import { useQuery } from '@tanstack/react-query';
import { Bike, Box, ChevronLeft, Layers, Search, X } from 'lucide-react-native';

import { catalogApi } from '@/api/catalog.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ProductCard } from '@/components/product/ProductCard';
import { AppText } from '@/components/ui/AppText';
import { DiagonalBackdrop } from '@/components/ui/DiagonalBackdrop';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { resolveMediaUrl } from '@/utils/media';

export default function HomeScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const bannerWidth = windowWidth - spacing.lg * 2;
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [selectedModel, setSelectedModel] = useState<string | undefined>(undefined);
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);

  const handleSearchSubmit = () => {
    const q = searchText.trim();
    router.push({
      pathname: '/catalog/products',
      params: q ? { search: q, title: `جستجو: ${q}` } : {},
    });
  };

  const bannersQuery = useQuery({
    queryKey: ['catalog', 'banners'],
    queryFn: catalogApi.getBanners,
  });

  const categoriesQuery = useQuery({
    queryKey: ['catalog', 'categories'],
    queryFn: catalogApi.getCategories,
  });

  const modelsQuery = useQuery({
    queryKey: ['catalog', 'motorcycle-models'],
    queryFn: catalogApi.getMotorcycleModels,
  });

  const productsQuery = useQuery({
    queryKey: ['products', 'home', selectedCategory ?? 'all', selectedModel ?? 'all'],
    queryFn: () =>
      catalogApi.getProducts({
        page: 1,
        limit: 12,
        category: selectedCategory,
        motorcycleModel: selectedModel,
      }),
  });

  const popularQuery = useQuery({
    queryKey: ['products', 'popular'],
    queryFn: () =>
      catalogApi.getProducts({
        page: 1,
        limit: 8,
        sort: 'popular',
      }),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      bannersQuery.refetch(),
      categoriesQuery.refetch(),
      modelsQuery.refetch(),
      productsQuery.refetch(),
      popularQuery.refetch(),
    ]);
    setRefreshing(false);
  }, [bannersQuery, categoriesQuery, modelsQuery, productsQuery, popularQuery]);

  const banners = bannersQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const models = modelsQuery.data ?? [];
  const products = productsQuery.data?.items ?? [];
  const popularProducts = popularQuery.data?.items ?? [];

  const isInitialLoading =
    productsQuery.isLoading &&
    bannersQuery.isLoading &&
    categoriesQuery.isLoading &&
    products.length === 0;

  return (
    <ScreenContainer>
      <DiagonalBackdrop variant="home" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Sleek Top Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image
              source={require('../../../assets/logo-transparent.png')}
              style={styles.brandLogo}
              contentFit="contain"
            />
            <View style={styles.brandTextCol}>
              <AppText weight="bold" style={styles.brandTitle}>
                رایدرکس
              </AppText>
              <AppText color={colors.textMuted} style={styles.subtitle}>
                قطعات تخصصی موتورسیکلت
              </AppText>
            </View>
          </View>

          <Pressable
            onPress={() => router.push('/(tabs)/showroom')}
            style={({ pressed }) => [styles.showroomPill, pressed && { opacity: 0.85 }]}
          >
            <Box color={colors.textOnPrimary} size={15} strokeWidth={2.2} />
            <AppText weight="bold" color={colors.textOnPrimary} style={styles.showroomPillText}>
              نمایشگاه ۳D
            </AppText>
          </Pressable>
        </View>

        {/* Real Search Input */}
        <View style={[styles.searchBar, searchFocused && styles.searchBarFocused]}>
          <Search color={searchFocused ? colors.primary : colors.textMuted} size={18} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
            placeholder="جستجوی قطعه، برند یا مدل موتور..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
          {searchText.length > 0 ? (
            <Pressable onPress={() => setSearchText('')} hitSlop={8} style={styles.clearBtn}>
              <X color={colors.textMuted} size={16} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={handleSearchSubmit}
            style={({ pressed }) => [styles.searchSubmitBtn, pressed && { opacity: 0.85 }]}
          >
            <AppText weight="bold" color={colors.textOnPrimary} style={styles.searchSubmitText}>
              جستجو
            </AppText>
          </Pressable>
        </View>

        {isInitialLoading ? (
          <View style={styles.loadingWrap}>
            <LoadingView message="در حال دریافت محصولات رایدرکس..." />
          </View>
        ) : productsQuery.isError && products.length === 0 ? (
          <ErrorView message="خطا در ارتباط با سرور رایدرکس" onRetry={onRefresh} />
        ) : (
          <>
            {/* Hero Banners (from riderex.ir heroSlides) */}
            {banners.length > 0 ? (
              <View style={styles.heroWrapper}>
                <FlatList
                  data={banners}
                  keyExtractor={(item, idx) => item.id ?? String(idx)}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  snapToInterval={bannerWidth + spacing.md}
                  decelerationRate="fast"
                  onMomentumScrollEnd={(e) => {
                    const idx = Math.round(
                      e.nativeEvent.contentOffset.x / (bannerWidth + spacing.md)
                    );
                    setActiveBannerIndex(Math.max(0, Math.min(idx, banners.length - 1)));
                  }}
                  contentContainerStyle={styles.bannerList}
                  renderItem={({ item }) => {
                    const imgUrl = resolveMediaUrl(
                      item.mobileImageUrl || item.imageUrl || item.image
                    );
                    const headline =
                      [item.titleLine1, item.titleLine2].filter(Boolean).join(' ') ||
                      item.title ||
                      'فروشگاه رایدرکس';
                    const subline =
                      [item.subtitleLine1, item.subtitleLine2].filter(Boolean).join(' • ') ||
                      item.subtitle;

                    const handleBannerPress = () => {
                      const cta = item.ctaLink || item.link || item.targetUrl || '';
                      if (cta.includes('/product/')) {
                        const slug = cta.split('/product/')[1]?.split('?')[0];
                        if (slug) {
                          router.push({ pathname: '/product/[slug]', params: { slug } });
                          return;
                        }
                      }
                      router.push('/catalog/products');
                    };

                    return (
                      <Pressable
                        onPress={handleBannerPress}
                        style={[styles.bannerCard, { width: bannerWidth }]}
                      >
                        {imgUrl ? (
                          <Image
                            source={{ uri: imgUrl }}
                            style={styles.bannerImage}
                            contentFit="cover"
                          />
                        ) : (
                          <View style={styles.bannerFallback} />
                        )}

                        <View style={styles.bannerGradientWrap} pointerEvents="none">
                          <Svg width="100%" height="100%" preserveAspectRatio="none">
                            <Defs>
                              <SvgLinearGradient id={`heroGrad-${item.id}`} x1="1" y1="0.2" x2="0" y2="0.8">
                                <Stop offset="0" stopColor="#141821" stopOpacity="0.96" />
                                <Stop offset="0.45" stopColor="#141821" stopOpacity="0.78" />
                                <Stop offset="0.75" stopColor="#141821" stopOpacity="0.25" />
                                <Stop offset="1" stopColor="#141821" stopOpacity="0.05" />
                              </SvgLinearGradient>
                            </Defs>
                            <Rect width="100%" height="100%" fill={`url(#heroGrad-${item.id})`} />
                          </Svg>
                        </View>

                        <View style={styles.bannerContent}>
                          {item.eyebrow ? (
                            <AppText weight="bold" color={colors.primaryLight} style={styles.bannerEyebrow}>
                              {item.eyebrow}
                            </AppText>
                          ) : null}
                          <AppText weight="extraBold" style={styles.bannerTitle} numberOfLines={2}>
                            {headline}
                          </AppText>
                          {subline ? (
                            <AppText
                              color={colors.textSecondary}
                              style={styles.bannerSub}
                              numberOfLines={2}
                            >
                              {subline}
                            </AppText>
                          ) : null}
                          {item.showButton !== false ? (
                            <View style={styles.bannerCta}>
                              <AppText weight="bold" color={colors.textOnPrimary} style={styles.bannerCtaText}>
                                {item.ctaText || 'مشاهده محصول'}
                              </AppText>
                            </View>
                          ) : null}
                        </View>
                      </Pressable>
                    );
                  }}
                />
                {banners.length > 1 ? (
                  <View style={styles.bannerDots}>
                    {banners.map((b, idx) => (
                      <View
                        key={b.id || idx}
                        style={[
                          styles.bannerDot,
                          idx === activeBannerIndex && styles.bannerDotActive,
                        ]}
                      />
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Floating Category Icon Tiles (Figma style) */}
            {categories.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tilesRow}
              >
                <Pressable
                  onPress={() => setSelectedCategory(undefined)}
                  style={[
                    styles.categoryTile,
                    !selectedCategory && styles.categoryTileActive,
                  ]}
                >
                  <Layers
                    color={!selectedCategory ? colors.textOnPrimary : colors.textSecondary}
                    size={20}
                  />
                  <AppText
                    weight={!selectedCategory ? 'bold' : 'medium'}
                    color={!selectedCategory ? colors.textOnPrimary : colors.textSecondary}
                    style={styles.tileText}
                  >
                    همه
                  </AppText>
                </Pressable>

                {categories.map((cat) => {
                  const slug = cat.slug || cat.id;
                  const active = selectedCategory === slug;
                  const img = resolveMediaUrl(cat.imageUrl || cat.image);
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => setSelectedCategory(active ? undefined : slug)}
                      style={[styles.categoryTile, active && styles.categoryTileActive]}
                    >
                      {img ? (
                        <Image
                          source={{ uri: img }}
                          style={styles.tileImage}
                          contentFit="cover"
                        />
                      ) : (
                        <Layers
                          color={active ? colors.textOnPrimary : colors.textSecondary}
                          size={20}
                        />
                      )}
                      <AppText
                        weight={active ? 'bold' : 'medium'}
                        color={active ? colors.textOnPrimary : colors.textSecondary}
                        style={styles.tileText}
                        numberOfLines={1}
                      >
                        {cat.name || cat.title}
                      </AppText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : null}

            {/* Motorcycle Models Quick Filter */}
            {models.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <AppText weight="bold" style={styles.sectionTitle}>
                    مدل موتورسیکلت
                  </AppText>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}
                >
                  {models.map((model) => {
                    const slug = model.slug || model.id;
                    const active = selectedModel === slug;
                    return (
                      <Pressable
                        key={model.id}
                        onPress={() => setSelectedModel(active ? undefined : slug)}
                        style={[styles.modelChip, active && styles.modelChipActive]}
                      >
                        <Bike
                          color={active ? colors.textOnPrimary : colors.primary}
                          size={15}
                        />
                        <AppText
                          weight="medium"
                          color={active ? colors.textOnPrimary : colors.textPrimary}
                          style={styles.chipText}
                        >
                          {model.name || model.title}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}

            {/* Hot Sales / Popular Horizontal Strip (Figma Ecommerce-inspired) */}
            {popularProducts.length > 0 && !selectedCategory && !selectedModel ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <AppText weight="bold" style={styles.sectionTitle}>
                    پرفروش‌ترین‌ها
                  </AppText>
                  <Pressable
                    onPress={() => router.push('/catalog/products')}
                    style={styles.seeAllBtn}
                  >
                    <AppText weight="medium" color={colors.primary} style={styles.seeAllText}>
                      همه
                    </AppText>
                    <ChevronLeft color={colors.primary} size={16} />
                  </Pressable>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalProductsRow}
                >
                  {popularProducts.map((item) => (
                    <View key={`pop-${item.id || item.slug}`} style={styles.horizontalCardWrap}>
                      <ProductCard product={item} />
                    </View>
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {/* Products Grid */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <AppText weight="bold" style={styles.sectionTitle}>
                  {selectedCategory || selectedModel ? 'محصولات فیلترشده' : 'محصولات رایدرکس'}
                </AppText>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/catalog/products',
                      params: {
                        category: selectedCategory,
                        motorcycleModel: selectedModel,
                      },
                    })
                  }
                  style={styles.seeAllBtn}
                >
                  <AppText weight="medium" color={colors.primary} style={styles.seeAllText}>
                    مشاهده همه
                  </AppText>
                  <ChevronLeft color={colors.primary} size={16} />
                </Pressable>
              </View>

              {productsQuery.isFetching && products.length === 0 ? (
                <LoadingView />
              ) : products.length === 0 ? (
                <EmptyView
                  title="محصولی با این فیلتر یافت نشد"
                  description="فیلتر دیگری را انتخاب کنید."
                />
              ) : (
                <View style={styles.productsGrid}>
                  {products.map((product) => (
                    <View key={product.id || product.slug} style={styles.gridItem}>
                      <ProductCard product={product} />
                    </View>
                  ))}
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  brandLogo: {
    width: 66,
    height: 40,
  },
  brandTextCol: {
    gap: 1,
    flex: 1,
  },
  brandTitle: {
    fontSize: 16,
  },
  subtitle: {
    fontSize: 11,
  },
  showroomPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radii.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  showroomPillText: {
    fontSize: 12,
  },
  searchBar: {
    marginHorizontal: spacing.lg,
    height: 48,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingStart: spacing.md,
    paddingEnd: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchBarFocused: {
    borderColor: colors.primary,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontSize: 13,
    textAlign: 'right',
    writingDirection: 'rtl',
    height: '100%',
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0 } as object) : {}),
  },
  clearBtn: {
    padding: 4,
  },
  searchSubmitBtn: {
    backgroundColor: colors.surfaceHighlight,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 34,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSubmitText: {
    fontSize: 12,
  },
  loadingWrap: {
    minHeight: 320,
  },
  heroWrapper: {
    gap: spacing.sm,
  },
  bannerList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  bannerCard: {
    height: 190,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerFallback: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
  },
  bannerGradientWrap: {
    ...StyleSheet.absoluteFill,
  },
  bannerContent: {
    ...StyleSheet.absoluteFill,
    padding: spacing.lg,
    justifyContent: 'center',
    alignItems: 'flex-start',
    maxWidth: '68%',
    gap: 5,
  },
  bannerEyebrow: {
    fontSize: 10,
    letterSpacing: 0.8,
  },
  bannerTitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  bannerSub: {
    fontSize: 11,
    lineHeight: 18,
  },
  bannerCta: {
    marginTop: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
  bannerCtaText: {
    fontSize: 11,
  },
  bannerDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  bannerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textMuted,
  },
  bannerDotActive: {
    width: 18,
    backgroundColor: colors.primary,
  },
  tilesRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  categoryTile: {
    minWidth: 74,
    height: 68,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  categoryTileActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  tileImage: {
    width: 24,
    height: 24,
    borderRadius: 6,
  },
  tileText: {
    fontSize: 11,
    maxWidth: 76,
    textAlign: 'center',
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: 12,
  },
  chipRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  modelChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },
  modelChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
  },
  horizontalProductsRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  horizontalCardWrap: {
    width: 156,
  },
  productsGrid: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  gridItem: {
    width: '48%',
  },
});
