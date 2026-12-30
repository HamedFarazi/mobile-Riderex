import { useCallback, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Bike, Box, ChevronLeft, Search, X } from 'lucide-react-native';

import { catalogApi } from '@/api/catalog.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ProductCard } from '@/components/product/ProductCard';
import { AppText } from '@/components/ui/AppText';
import { ErrorView, LoadingView } from '@/components/ui/StateViews';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { resolveMediaUrl } from '@/utils/media';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_WIDTH = SCREEN_WIDTH - spacing.lg * 2;

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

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
    queryKey: ['products', 'home'],
    queryFn: () => catalogApi.getProducts({ page: 1, limit: 10 }),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      bannersQuery.refetch(),
      categoriesQuery.refetch(),
      modelsQuery.refetch(),
      productsQuery.refetch(),
    ]);
    setRefreshing(false);
  }, [bannersQuery, categoriesQuery, modelsQuery, productsQuery]);

  const banners = bannersQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const models = modelsQuery.data ?? [];
  const products = productsQuery.data?.items ?? [];

  const isInitialLoading =
    productsQuery.isLoading &&
    bannersQuery.isLoading &&
    categoriesQuery.isLoading &&
    products.length === 0;

  return (
    <ScreenContainer>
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
        {/* Top Brand Header */}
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
          <ErrorView
            message="خطا در ارتباط با سرور رایدرکس"
            onRetry={onRefresh}
          />
        ) : (
          <>
            {/* Banners Carousel */}
            {banners.length > 0 ? (
              <FlatList
                data={banners}
                keyExtractor={(item, idx) => item.id ?? String(idx)}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                snapToInterval={BANNER_WIDTH + spacing.md}
                decelerationRate="fast"
                contentContainerStyle={styles.bannerList}
                renderItem={({ item }) => {
                  const imgUrl = resolveMediaUrl(item.mobileImageUrl || item.imageUrl || item.image);
                  return (
                    <Pressable
                      onPress={() => router.push('/catalog/products')}
                      style={styles.bannerCard}
                    >
                      {imgUrl ? (
                        <Image
                          source={{ uri: imgUrl }}
                          style={styles.bannerImage}
                          contentFit="cover"
                        />
                      ) : (
                        <View style={styles.bannerFallback}>
                          <AppText weight="bold" style={styles.bannerTitle}>
                            {item.title || 'فروشگاه رایدرکس'}
                          </AppText>
                        </View>
                      )}
                      {item.title && imgUrl ? (
                        <View style={styles.bannerOverlay}>
                          <AppText weight="bold" style={styles.bannerTitle} numberOfLines={1}>
                            {item.title}
                          </AppText>
                          {item.subtitle ? (
                            <AppText color={colors.textSecondary} style={styles.bannerSub} numberOfLines={1}>
                              {item.subtitle}
                            </AppText>
                          ) : null}
                        </View>
                      ) : null}
                    </Pressable>
                  );
                }}
              />
            ) : null}

            {/* Motorcycle Models Quick Filter */}
            {models.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <AppText weight="bold" style={styles.sectionTitle}>
                    انتخاب بر اساس مدل موتور
                  </AppText>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}
                >
                  {models.map((model) => (
                    <Pressable
                      key={model.id}
                      onPress={() =>
                        router.push({
                          pathname: '/catalog/products',
                          params: {
                            motorcycleModel: model.slug || model.id,
                            title: model.name || model.title || '',
                          },
                        })
                      }
                      style={styles.modelChip}
                    >
                      <Bike color={colors.primary} size={15} />
                      <AppText weight="medium" style={styles.chipText}>
                        {model.name || model.title}
                      </AppText>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            ) : null}

            {/* Categories Horizontal */}
            {categories.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <AppText weight="bold" style={styles.sectionTitle}>
                    دسته‌بندی‌ها
                  </AppText>
                  <Pressable
                    onPress={() => router.push('/(tabs)/categories')}
                    style={styles.seeAllBtn}
                  >
                    <AppText weight="medium" color={colors.primary} style={styles.seeAllText}>
                      همه دسته‌ها
                    </AppText>
                    <ChevronLeft color={colors.primary} size={16} />
                  </Pressable>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}
                >
                  {categories.map((cat) => {
                    const img = resolveMediaUrl(cat.imageUrl || cat.image);
                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() =>
                          router.push({
                            pathname: '/catalog/products',
                            params: {
                              category: cat.slug || cat.id,
                              title: cat.name || cat.title || '',
                            },
                          })
                        }
                        style={styles.categoryCard}
                      >
                        {img ? (
                          <Image source={{ uri: img }} style={styles.categoryThumb} contentFit="cover" />
                        ) : null}
                        <AppText weight="medium" style={styles.categoryName} numberOfLines={2}>
                          {cat.name || cat.title}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}

            {/* Latest Products 2-column Grid */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <AppText weight="bold" style={styles.sectionTitle}>
                  جدیدترین محصولات
                </AppText>
                <Pressable
                  onPress={() => router.push('/catalog/products')}
                  style={styles.seeAllBtn}
                >
                  <AppText weight="medium" color={colors.primary} style={styles.seeAllText}>
                    مشاهده همه
                  </AppText>
                  <ChevronLeft color={colors.primary} size={16} />
                </Pressable>
              </View>

              <View style={styles.productsGrid}>
                {products.map((product) => (
                  <View key={product.id || product.slug} style={styles.gridItem}>
                    <ProductCard product={product} />
                  </View>
                ))}
              </View>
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
    paddingBottom: spacing.sm,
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
    width: 68,
    height: 42,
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
    paddingVertical: 8,
    borderRadius: radii.md,
  },
  showroomPillText: {
    fontSize: 12,
  },
  searchBar: {
    marginHorizontal: spacing.lg,
    height: 48,
    borderRadius: radii.md,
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
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSubmitText: {
    fontSize: 12,
  },
  loadingWrap: {
    minHeight: 320,
  },
  bannerList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  bannerCard: {
    width: BANNER_WIDTH,
    height: 170,
    borderRadius: radii.lg,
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
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.md,
    backgroundColor: 'rgba(11, 11, 13, 0.72)',
  },
  bannerTitle: {
    fontSize: 14,
  },
  bannerSub: {
    fontSize: 11,
    marginTop: 2,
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
    borderRadius: radii.full,
  },
  chipText: {
    fontSize: 12,
  },
  categoryCard: {
    width: 112,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.sm,
    alignItems: 'center',
    gap: spacing.xs,
  },
  categoryThumb: {
    width: 48,
    height: 48,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceElevated,
  },
  categoryName: {
    fontSize: 12,
    textAlign: 'center',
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
