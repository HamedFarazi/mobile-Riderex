import { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  Linking,
  Modal,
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
import {
  ArrowLeft,
  Box,
  ChevronLeft,
  ChevronRight,
  Layers,
  Play,
  Search,
  X,
} from 'lucide-react-native';

import { catalogApi } from '@/api/catalog.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ProductCard } from '@/components/product/ProductCard';
import { AppText } from '@/components/ui/AppText';
import { DiagonalBackdrop } from '@/components/ui/DiagonalBackdrop';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { HomeStory } from '@/types/api.types';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { toPersianDigits } from '@/utils/format';
import { resolveMediaUrl } from '@/utils/media';

export default function HomeScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const bannerWidth = windowWidth - spacing.lg * 2;
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [activeStory, setActiveStory] = useState<HomeStory | null>(null);
  const bannerListRef = useRef<FlatList<any>>(null);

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

  const storiesQuery = useQuery({
    queryKey: ['catalog', 'stories'],
    queryFn: catalogApi.getStories,
  });

  const categoriesQuery = useQuery({
    queryKey: ['catalog', 'categories'],
    queryFn: catalogApi.getCategories,
  });

  const productsQuery = useQuery({
    queryKey: ['products', 'home', selectedCategory ?? 'all'],
    queryFn: () =>
      catalogApi.getProducts({
        page: 1,
        limit: 12,
        category: selectedCategory,
      }),
  });

  const popularQuery = useQuery({
    queryKey: ['products', 'newest-strip'],
    queryFn: () =>
      catalogApi.getProducts({
        page: 1,
        limit: 8,
        sort: 'newest',
      }),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      bannersQuery.refetch(),
      storiesQuery.refetch(),
      categoriesQuery.refetch(),
      productsQuery.refetch(),
      popularQuery.refetch(),
    ]);
    setRefreshing(false);
  }, [bannersQuery, storiesQuery, categoriesQuery, productsQuery, popularQuery]);

  const banners = bannersQuery.data ?? [];
  const stories = storiesQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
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
            {/* Website-style Hero Banners (from riderex.ir heroSlides) */}
            {banners.length > 0 ? (
              <View style={styles.heroWrapper}>
                <FlatList
                  ref={bannerListRef}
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
                    const line1 = item.titleLine1 || item.title || 'فروشگاه رایدرکس';
                    const line2 = item.titleLine2 || '';
                    const subline1 = item.subtitleLine1 || item.subtitle || '';
                    const subline2 = item.subtitleLine2 || '';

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
                            contentPosition="right center"
                          />
                        ) : (
                          <View style={styles.bannerFallback} />
                        )}

                        {/* Exact 108deg hero-slash light frosted gradient from riderex.ir */}
                        <View style={styles.bannerGradientWrap} pointerEvents="none">
                          <Svg width="100%" height="100%" preserveAspectRatio="none">
                            <Defs>
                              <SvgLinearGradient id={`heroSlash-${item.id}`} x1="0" y1="0.2" x2="1" y2="0.65">
                                <Stop offset="0" stopColor="#F4F5F8" stopOpacity="0.97" />
                                <Stop offset="0.33" stopColor="#F4F5F8" stopOpacity="0.91" />
                                <Stop offset="0.49" stopColor="#F4F5F8" stopOpacity="0.54" />
                                <Stop offset="0.62" stopColor="#101116" stopOpacity="0.12" />
                                <Stop offset="1" stopColor="#050507" stopOpacity="0.22" />
                              </SvgLinearGradient>
                            </Defs>
                            <Rect width="100%" height="100%" fill={`url(#heroSlash-${item.id})`} />
                          </Svg>
                        </View>

                        <View style={styles.bannerContent}>
                          {item.eyebrow ? (
                            <View style={styles.eyebrowRow}>
                              <AppText weight="bold" color="#475569" style={styles.bannerEyebrow}>
                                {item.eyebrow}
                              </AppText>
                              <View style={styles.eyebrowLine} />
                            </View>
                          ) : null}

                          <View style={styles.headlineWrap}>
                            <AppText weight="extraBold" color="#111318" style={styles.bannerTitleLine1} numberOfLines={1}>
                              {line1}
                            </AppText>
                            {line2 ? (
                              <AppText weight="extraBold" color={colors.primary} style={styles.bannerTitleLine2} numberOfLines={1}>
                                {line2}
                              </AppText>
                            ) : null}
                          </View>

                          {subline1 || subline2 ? (
                            <View style={styles.subWrap}>
                              {subline1 ? (
                                <AppText weight="medium" color="#2E3440" style={styles.bannerSub} numberOfLines={1}>
                                  {subline1}
                                </AppText>
                              ) : null}
                              {subline2 ? (
                                <AppText color="#4B5563" style={styles.bannerSub2} numberOfLines={1}>
                                  {subline2}
                                </AppText>
                              ) : null}
                            </View>
                          ) : null}

                          <View style={styles.bannerBtnsCol}>
                            {item.showButton !== false ? (
                              <Pressable onPress={handleBannerPress} style={styles.bannerCta}>
                                <AppText weight="bold" color={colors.textOnPrimary} style={styles.bannerCtaText}>
                                  {item.ctaText || 'مشاهده محصول'}
                                </AppText>
                                <ArrowLeft color={colors.textOnPrimary} size={13} strokeWidth={2.5} />
                              </Pressable>
                            ) : null}

                            {item.showIntroButton && item.introMediaUrl ? (
                              <Pressable
                                onPress={() => Linking.openURL(item.introMediaUrl!)}
                                style={styles.introVideoBtn}
                              >
                                <View style={styles.playCircle}>
                                  <Play color="#1F2937" fill="#1F2937" size={8} />
                                </View>
                                <AppText weight="bold" color="#1F2937" style={styles.introVideoText}>
                                  {item.introButtonText || 'ویدیو معرفی'}
                                </AppText>
                              </Pressable>
                            ) : null}
                          </View>
                        </View>
                      </Pressable>
                    );
                  }}
                />

                {banners.length > 1 ? (
                  <View style={styles.sliderControls}>
                    <View style={styles.sliderProgressRow}>
                      <AppText weight="extraBold" color={colors.primary} style={styles.slideNum}>
                        {String(activeBannerIndex + 1).padStart(2, '0')}
                      </AppText>
                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${((activeBannerIndex + 1) / banners.length) * 100}%` },
                          ]}
                        />
                      </View>
                      <AppText weight="bold" color={colors.textSecondary} style={styles.slideTotal}>
                        {String(banners.length).padStart(2, '0')}
                      </AppText>
                    </View>

                    <View style={styles.sliderArrows}>
                      <Pressable
                        onPress={() => {
                          const prev = activeBannerIndex > 0 ? activeBannerIndex - 1 : banners.length - 1;
                          setActiveBannerIndex(prev);
                          bannerListRef.current?.scrollToIndex({ index: prev, animated: true });
                        }}
                        style={styles.arrowCircleBtn}
                      >
                        <ChevronLeft color={colors.textPrimary} size={16} />
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          const next = activeBannerIndex < banners.length - 1 ? activeBannerIndex + 1 : 0;
                          setActiveBannerIndex(next);
                          bannerListRef.current?.scrollToIndex({ index: next, animated: true });
                        }}
                        style={styles.arrowCircleBtn}
                      >
                        <ChevronRight color={colors.textPrimary} size={16} />
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Riderex Garage Categories Cards */}
            {categories.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <AppText weight="bold" style={styles.sectionTitle}>
                    دسته‌بندی‌ها
                  </AppText>
                  {selectedCategory ? (
                    <Pressable
                      onPress={() => setSelectedCategory(undefined)}
                      style={styles.seeAllBtn}
                    >
                      <AppText weight="medium" color={colors.primary} style={styles.seeAllText}>
                        نمایش همه
                      </AppText>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => router.push('/(tabs)/categories')}
                      style={styles.seeAllBtn}
                    >
                      <AppText weight="medium" color={colors.primary} style={styles.seeAllText}>
                        همه دسته‌ها
                      </AppText>
                      <ChevronLeft color={colors.primary} size={16} />
                    </Pressable>
                  )}
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.garageRow}
                >
                  {categories.map((cat, idx) => {
                    const slug = cat.slug || cat.id;
                    const active = selectedCategory === slug;
                    const img = resolveMediaUrl(cat.imageUrl || cat.image);
                    const catName = cat.name || cat.title || 'دسته‌بندی';
                    const numLabel = String(idx + 1).padStart(2, '0');

                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() => setSelectedCategory(active ? undefined : slug)}
                        style={({ pressed }) => [
                          styles.garageCard,
                          active && styles.garageCardActive,
                          pressed && { opacity: 0.9 },
                        ]}
                      >
                        <View style={styles.garageMediaBox}>
                          {img ? (
                            <Image
                              source={{ uri: img }}
                              style={styles.garageImg}
                              contentFit="cover"
                            />
                          ) : (
                            <View style={styles.garageImgFallback}>
                              <Layers color="rgba(255,255,255,0.22)" size={32} />
                            </View>
                          )}

                          <View style={styles.garageBottomFade} pointerEvents="none">
                            <Svg width="100%" height="100%" preserveAspectRatio="none">
                              <Defs>
                                <SvgLinearGradient id={`gFade-${cat.id}`} x1="0" y1="0" x2="0" y2="1">
                                  <Stop offset="0" stopColor="#0E1016" stopOpacity="0" />
                                  <Stop offset="1" stopColor="#0E1016" stopOpacity="1" />
                                </SvgLinearGradient>
                              </Defs>
                              <Rect width="100%" height="100%" fill={`url(#gFade-${cat.id})`} />
                            </Svg>
                          </View>

                          <AppText weight="extraBold" style={styles.garageNumber}>
                            {numLabel}
                          </AppText>
                        </View>

                        <View style={[styles.garageCaption, active && styles.garageCaptionActive]}>
                          <View>
                            <AppText color={colors.textSecondary} style={styles.garageSub} numberOfLines={1}>
                              {catName} باکیفیت و اصل
                            </AppText>
                            <AppText weight="extraBold" style={styles.garageTitle} numberOfLines={1}>
                              {catName}
                            </AppText>
                          </View>

                          <View style={styles.garageFooter}>
                            <View style={styles.garageCountPill}>
                              <AppText weight="bold" color="#FF4D5A" style={styles.garageCountNum}>
                                {toPersianDigits(cat.productCount ?? 0)}
                              </AppText>
                              <AppText color={colors.textSecondary} style={styles.garageCountLabel}>
                                محصول
                              </AppText>
                            </View>

                            <View style={[styles.garageArrowPill, active && styles.garageArrowPillActive]}>
                              <ArrowLeft
                                color={active ? '#FFFFFF' : '#FF6B76'}
                                size={13}
                                strokeWidth={2.3}
                              />
                            </View>
                          </View>
                        </View>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}

            {/* Website Stories Carousel */}
            {stories.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.storiesRow}
              >
                {stories.map((story) => {
                  const coverUrl = resolveMediaUrl(story.coverImage || story.mediaUrl);
                  return (
                    <Pressable
                      key={story.id}
                      onPress={() => setActiveStory(story)}
                      style={({ pressed }) => [styles.storyItem, pressed && { opacity: 0.85 }]}
                    >
                      <View style={styles.storyRing}>
                        <View style={styles.storyInnerRing}>
                          {coverUrl ? (
                            <Image
                              source={{ uri: coverUrl }}
                              style={styles.storyAvatar}
                              contentFit="cover"
                            />
                          ) : (
                            <View style={styles.storyAvatarFallback} />
                          )}
                        </View>
                        {story.mediaType === 'video' ? (
                          <View style={styles.storyVideoBadge}>
                            <Play color="#FFFFFF" fill="#FFFFFF" size={8} />
                          </View>
                        ) : null}
                      </View>
                      <AppText weight="medium" style={styles.storyTitle} numberOfLines={2}>
                        {story.title}
                      </AppText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : null}

            {/* Hot Sales / Popular Horizontal Strip (Figma Ecommerce-inspired) */}
            {popularProducts.length > 0 && !selectedCategory ? (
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
                  {selectedCategory ? 'محصولات دسته‌بندی' : 'محصولات رایدرکس'}
                </AppText>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/catalog/products',
                      params: {
                        category: selectedCategory,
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

      {/* Story Viewer Modal */}
      <Modal
        visible={Boolean(activeStory)}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveStory(null)}
      >
        <View style={styles.storyModalBackdrop}>
          <View style={styles.storyModalCard}>
            <View style={styles.storyModalHeader}>
              {activeStory?.tag ? (
                <View style={styles.storyTagPill}>
                  <AppText weight="bold" color={colors.primaryLight} style={styles.storyTagText}>
                    {activeStory.tag}
                  </AppText>
                </View>
              ) : (
                <View />
              )}
              <Pressable
                onPress={() => setActiveStory(null)}
                style={styles.storyCloseBtn}
                hitSlop={8}
              >
                <X color={colors.textPrimary} size={20} />
              </Pressable>
            </View>

            {activeStory ? (
              <>
                <View style={styles.storyMediaBox}>
                  <Image
                    source={{
                      uri:
                        resolveMediaUrl(
                          activeStory.mediaType === 'image'
                            ? activeStory.mediaUrl || activeStory.coverImage
                            : activeStory.coverImage
                        ) ?? undefined,
                    }}
                    style={styles.storyMediaImg}
                    contentFit="cover"
                  />
                  {activeStory.mediaType === 'video' && activeStory.mediaUrl ? (
                    <Pressable
                      onPress={() => Linking.openURL(activeStory.mediaUrl!)}
                      style={styles.storyPlayOverlay}
                    >
                      <View style={styles.storyBigPlay}>
                        <Play color="#FFFFFF" fill="#FFFFFF" size={24} />
                      </View>
                      <AppText weight="bold" style={styles.storyPlayLabel}>
                        پخش ویدیو
                      </AppText>
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.storyModalBody}>
                  {activeStory.headline ? (
                    <AppText weight="bold" style={styles.storyHeadline}>
                      {activeStory.headline}
                    </AppText>
                  ) : null}
                  {activeStory.description ? (
                    <AppText color={colors.textSecondary} style={styles.storyDesc}>
                      {activeStory.description}
                    </AppText>
                  ) : null}
                  {activeStory.ctaText ? (
                    <Pressable
                      onPress={() => {
                        const cta = activeStory.ctaLink || '';
                        setActiveStory(null);
                        if (cta.includes('/product/')) {
                          const slug = cta.split('/product/')[1]?.split('?')[0];
                          if (slug) {
                            router.push({ pathname: '/product/[slug]', params: { slug } });
                            return;
                          }
                        }
                        if (cta.includes('category=')) {
                          const cat = cta.split('category=')[1]?.split('&')[0];
                          if (cat) {
                            router.push({
                              pathname: '/catalog/products',
                              params: { category: cat },
                            });
                            return;
                          }
                        }
                        router.push('/catalog/products');
                      }}
                      style={styles.storyCtaBtn}
                    >
                      <AppText weight="bold" color={colors.textOnPrimary} style={styles.storyCtaText}>
                        {activeStory.ctaText}
                      </AppText>
                    </Pressable>
                  ) : null}
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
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
    height: 215,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: '#101218',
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
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '54%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bannerEyebrow: {
    fontSize: 9,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  eyebrowLine: {
    width: 18,
    height: 1.5,
    backgroundColor: colors.primary,
  },
  headlineWrap: {
    alignItems: 'center',
  },
  bannerTitleLine1: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  bannerTitleLine2: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  subWrap: {
    alignItems: 'center',
  },
  bannerSub: {
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
  },
  bannerSub2: {
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
  },
  bannerBtnsCol: {
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  bannerCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  bannerCtaText: {
    fontSize: 11,
  },
  introVideoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.16)',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  playCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  introVideoText: {
    fontSize: 10,
  },
  sliderControls: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sliderProgressRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.sm,
  },
  slideNum: {
    fontSize: 12,
  },
  progressTrack: {
    width: 36,
    height: 2,
    backgroundColor: 'rgba(148, 163, 184, 0.45)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  slideTotal: {
    fontSize: 12,
  },
  sliderArrows: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.xs,
  },
  arrowCircleBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  garageRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  garageCard: {
    width: 162,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: '#0E1016',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  garageCardActive: {
    borderColor: colors.primary,
  },
  garageMediaBox: {
    aspectRatio: 4 / 3,
    width: '100%',
    backgroundColor: '#0A0A0A',
    position: 'relative',
    overflow: 'hidden',
  },
  garageImg: {
    width: '100%',
    height: '100%',
  },
  garageImgFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#13161F',
  },
  garageBottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 36,
  },
  garageNumber: {
    position: 'absolute',
    top: 8,
    right: 10,
    fontSize: 22,
    lineHeight: 24,
    color: 'rgba(217, 4, 22, 0.62)',
    letterSpacing: -1,
  },
  garageCaption: {
    padding: spacing.sm,
    backgroundColor: '#0E1016',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    gap: spacing.sm,
  },
  garageCaptionActive: {
    borderTopColor: 'rgba(217, 4, 22, 0.35)',
  },
  garageSub: {
    fontSize: 10,
  },
  garageTitle: {
    fontSize: 13,
    marginTop: 1,
  },
  garageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.07)',
  },
  garageCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  garageCountNum: {
    fontSize: 10,
  },
  garageCountLabel: {
    fontSize: 10,
  },
  garageArrowPill: {
    width: 26,
    height: 22,
    borderRadius: radii.full,
    backgroundColor: 'rgba(217, 4, 22, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(217, 4, 22, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  garageArrowPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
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
  storiesRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  storyItem: {
    width: 76,
    alignItems: 'center',
    gap: 6,
  },
  storyRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 2.5,
    borderWidth: 2,
    borderColor: colors.primary,
    position: 'relative',
  },
  storyInnerRing: {
    flex: 1,
    borderRadius: 31,
    padding: 2,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  storyAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 29,
  },
  storyAvatarFallback: {
    flex: 1,
    borderRadius: 29,
    backgroundColor: colors.surfaceElevated,
  },
  storyVideoBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyTitle: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
  storyModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 14, 20, 0.88)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  storyModalCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  storyModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  storyTagPill: {
    backgroundColor: colors.primaryMuted,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  storyTagText: {
    fontSize: 11,
  },
  storyCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyMediaBox: {
    height: 260,
    backgroundColor: '#101218',
    position: 'relative',
  },
  storyMediaImg: {
    width: '100%',
    height: '100%',
  },
  storyPlayOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  storyBigPlay: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyPlayLabel: {
    fontSize: 12,
  },
  storyModalBody: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  storyHeadline: {
    fontSize: 16,
  },
  storyDesc: {
    fontSize: 13,
    lineHeight: 21,
  },
  storyCtaBtn: {
    marginTop: spacing.xs,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyCtaText: {
    fontSize: 13,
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
