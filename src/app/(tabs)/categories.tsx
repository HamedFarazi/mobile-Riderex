import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Bike, ChevronLeft, Layers, Search, Tag } from 'lucide-react-native';

import { catalogApi } from '@/api/catalog.api';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppText } from '@/components/ui/AppText';
import { ErrorView, LoadingView } from '@/components/ui/StateViews';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { resolveMediaUrl } from '@/utils/media';

type CatalogTab = 'categories' | 'brands' | 'models';

export default function CategoriesScreen() {
  const [activeTab, setActiveTab] = useState<CatalogTab>('categories');
  const [searchQuery, setSearchQuery] = useState('');

  const categoriesQuery = useQuery({
    queryKey: ['catalog', 'categories'],
    queryFn: catalogApi.getCategories,
  });

  const brandsQuery = useQuery({
    queryKey: ['catalog', 'brands'],
    queryFn: catalogApi.getBrands,
  });

  const modelsQuery = useQuery({
    queryKey: ['catalog', 'motorcycle-models'],
    queryFn: catalogApi.getMotorcycleModels,
  });

  const handleSearchSubmit = () => {
    const q = searchQuery.trim();
    router.push({
      pathname: '/catalog/products',
      params: q ? { search: q, title: `جستجو: ${q}` } : {},
    });
  };

  const isLoading =
    (activeTab === 'categories' && categoriesQuery.isLoading) ||
    (activeTab === 'brands' && brandsQuery.isLoading) ||
    (activeTab === 'models' && modelsQuery.isLoading);

  const isError =
    (activeTab === 'categories' && categoriesQuery.isError) ||
    (activeTab === 'brands' && brandsQuery.isError) ||
    (activeTab === 'models' && modelsQuery.isError);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <AppText weight="bold" style={styles.pageTitle}>
          دسته‌بندی‌ها و کاتالوگ
        </AppText>

        <View style={styles.searchBox}>
          <Search color={colors.textMuted} size={18} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
            placeholder="جستجوی محصول در رایدرکس..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.tabsRow}>
          <Pressable
            onPress={() => setActiveTab('categories')}
            style={[styles.tabPill, activeTab === 'categories' && styles.tabPillActive]}
          >
            <Layers
              color={activeTab === 'categories' ? colors.textOnPrimary : colors.textSecondary}
              size={15}
            />
            <AppText
              weight={activeTab === 'categories' ? 'bold' : 'medium'}
              color={activeTab === 'categories' ? colors.textOnPrimary : colors.textSecondary}
              style={styles.tabText}
            >
              دسته‌بندی‌ها
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('brands')}
            style={[styles.tabPill, activeTab === 'brands' && styles.tabPillActive]}
          >
            <Tag
              color={activeTab === 'brands' ? colors.textOnPrimary : colors.textSecondary}
              size={15}
            />
            <AppText
              weight={activeTab === 'brands' ? 'bold' : 'medium'}
              color={activeTab === 'brands' ? colors.textOnPrimary : colors.textSecondary}
              style={styles.tabText}
            >
              برندها
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('models')}
            style={[styles.tabPill, activeTab === 'models' && styles.tabPillActive]}
          >
            <Bike
              color={activeTab === 'models' ? colors.textOnPrimary : colors.textSecondary}
              size={15}
            />
            <AppText
              weight={activeTab === 'models' ? 'bold' : 'medium'}
              color={activeTab === 'models' ? colors.textOnPrimary : colors.textSecondary}
              style={styles.tabText}
            >
              مدل موتور
            </AppText>
          </Pressable>
        </View>
      </View>

      {isLoading ? (
        <LoadingView />
      ) : isError ? (
        <ErrorView
          onRetry={() => {
            if (activeTab === 'categories') categoriesQuery.refetch();
            if (activeTab === 'brands') brandsQuery.refetch();
            if (activeTab === 'models') modelsQuery.refetch();
          }}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.listContent}>
          {activeTab === 'categories' &&
            (categoriesQuery.data ?? []).map((cat) => {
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
                  style={styles.rowCard}
                >
                  <View style={styles.rowRight}>
                    {img ? (
                      <Image source={{ uri: img }} style={styles.thumb} contentFit="cover" />
                    ) : (
                      <View style={styles.thumbPlaceholder}>
                        <Layers color={colors.primary} size={18} />
                      </View>
                    )}
                    <AppText weight="medium" style={styles.rowTitle}>
                      {cat.name || cat.title}
                    </AppText>
                  </View>
                  <ChevronLeft color={colors.textMuted} size={18} />
                </Pressable>
              );
            })}

          {activeTab === 'brands' &&
            (brandsQuery.data ?? []).map((brand) => {
              const img = resolveMediaUrl(brand.logoUrl || brand.logo || brand.imageUrl || brand.image);
              return (
                <Pressable
                  key={brand.id}
                  onPress={() =>
                    router.push({
                      pathname: '/catalog/products',
                      params: {
                        brand: brand.slug || brand.id,
                        title: brand.name || brand.title || '',
                      },
                    })
                  }
                  style={styles.rowCard}
                >
                  <View style={styles.rowRight}>
                    {img ? (
                      <Image source={{ uri: img }} style={styles.thumb} contentFit="contain" />
                    ) : (
                      <View style={styles.thumbPlaceholder}>
                        <Tag color={colors.primary} size={18} />
                      </View>
                    )}
                    <AppText weight="medium" style={styles.rowTitle}>
                      {brand.name || brand.title}
                    </AppText>
                  </View>
                  <ChevronLeft color={colors.textMuted} size={18} />
                </Pressable>
              );
            })}

          {activeTab === 'models' &&
            (modelsQuery.data ?? []).map((model) => {
              const img = resolveMediaUrl(model.imageUrl || model.image);
              return (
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
                  style={styles.rowCard}
                >
                  <View style={styles.rowRight}>
                    {img ? (
                      <Image source={{ uri: img }} style={styles.thumb} contentFit="cover" />
                    ) : (
                      <View style={styles.thumbPlaceholder}>
                        <Bike color={colors.primary} size={18} />
                      </View>
                    )}
                    <AppText weight="medium" style={styles.rowTitle}>
                      {model.name || model.title}
                    </AppText>
                  </View>
                  <ChevronLeft color={colors.textMuted} size={18} />
                </Pressable>
              );
            })}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  pageTitle: {
    fontSize: 20,
  },
  searchBox: {
    height: 46,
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
    fontSize: 14,
    textAlign: 'right',
    writingDirection: 'rtl',
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0 } as object) : {}),
  },
  tabsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tabPill: {
    flex: 1,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: 12,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  rowCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  thumb: {
    width: 42,
    height: 42,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceElevated,
  },
  thumbPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: radii.sm,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 14,
    flex: 1,
  },
});
