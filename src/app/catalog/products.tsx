import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Search, X } from 'lucide-react-native';

import { catalogApi } from '@/api/catalog.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ProductCard } from '@/components/product/ProductCard';
import { AppText } from '@/components/ui/AppText';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/StateViews';
import { colors, fonts, radii, spacing } from '@/theme/tokens';

const SORT_OPTIONS = [
  { key: 'newest', label: 'جدیدترین' },
  { key: 'price_asc', label: 'ارزان‌ترین' },
  { key: 'price_desc', label: 'گران‌ترین' },
  { key: 'popular', label: 'پرفروش‌ترین' },
] as const;

export default function ProductsListScreen() {
  const params = useLocalSearchParams<{
    search?: string;
    category?: string;
    brand?: string;
    motorcycleModel?: string;
    title?: string;
  }>();

  const [searchInput, setSearchInput] = useState(params.search ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState(params.search ?? '');
  const [sort, setSort] = useState<string>('newest');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useInfiniteQuery({
    queryKey: [
      'products',
      'list',
      {
        search: debouncedSearch,
        category: params.category,
        brand: params.brand,
        motorcycleModel: params.motorcycleModel,
        sort,
      },
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      catalogApi.getProducts({
        page: pageParam,
        limit: 16,
        search: debouncedSearch || undefined,
        category: params.category,
        brand: params.brand,
        motorcycleModel: params.motorcycleModel,
        sort,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
  });

  const items = query.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <ScreenContainer>
      <ScreenHeader title={params.title || 'محصولات رایدرکس'} />

      <View style={styles.controls}>
        <View style={styles.searchBox}>
          <Search color={colors.textMuted} size={18} />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder="جستجوی نام محصول یا کد فنی..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
          {searchInput.length > 0 ? (
            <Pressable onPress={() => setSearchInput('')} hitSlop={8}>
              <X color={colors.textMuted} size={16} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortRow}
        >
          {SORT_OPTIONS.map((opt) => {
            const active = sort === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setSort(opt.key)}
                style={[styles.sortChip, active && styles.sortChipActive]}
              >
                <AppText
                  weight={active ? 'bold' : 'medium'}
                  color={active ? colors.textOnPrimary : colors.textSecondary}
                  style={styles.sortText}
                >
                  {opt.label}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {query.isLoading ? (
        <LoadingView />
      ) : query.isError ? (
        <ErrorView onRetry={() => query.refetch()} />
      ) : items.length === 0 ? (
        <EmptyView
          title="محصولی یافت نشد"
          description="فیلترها یا عبارت جستجو را تغییر دهید."
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item, idx) => item.id || item.slug || String(idx)}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          refreshing={query.isRefetching && !query.isFetchingNextPage}
          onRefresh={() => query.refetch()}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) {
              query.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <ProductCard product={item} />
            </View>
          )}
          ListFooterComponent={
            query.isFetchingNextPage ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : undefined
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  controls: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  searchBox: {
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: fonts.regular,
    fontSize: 13,
    textAlign: 'right',
    writingDirection: 'rtl',
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0 } as object) : {}),
  },
  sortRow: {
    gap: spacing.sm,
  },
  sortChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sortText: {
    fontSize: 12,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cardWrap: {
    width: '48%',
  },
  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
});
