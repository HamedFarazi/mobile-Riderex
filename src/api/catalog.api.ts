import { apiClient, unwrapResponse } from '@/api/client';
import {
  Banner,
  Brand,
  Category,
  ContactSettings,
  FooterSocial,
  GarageCategory,
  HomeStory,
  MotorcycleModel,
  PaginatedProducts,
  Product,
} from '@/types/api.types';

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  brand?: string;
  motorcycleModel?: string;
  sort?: string;
}

function normalizeArray<T>(payload: unknown, keys: string[] = ['items', 'data']): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    for (const key of keys) {
      const val = (payload as Record<string, unknown>)[key];
      if (Array.isArray(val)) return val as T[];
    }
  }
  return [];
}

export const catalogApi = {
  async getBanners(): Promise<Banner[]> {
    const res = await apiClient.get('/catalog/banners');
    return normalizeArray<Banner>(unwrapResponse(res.data), [
      'heroSlides',
      'items',
      'banners',
      'data',
    ]);
  },

  async getStories(): Promise<HomeStory[]> {
    const res = await apiClient.get('/catalog/banners');
    return normalizeArray<HomeStory>(unwrapResponse(res.data), ['stories']);
  },

  async getCategories(): Promise<Category[]> {
    const res = await apiClient.get('/catalog/categories');
    return normalizeArray<Category>(unwrapResponse(res.data), ['items', 'categories', 'data']);
  },

  async getGarageCategories(): Promise<GarageCategory[]> {
    const res = await apiClient.get('/catalog/garage-categories');
    return normalizeArray<GarageCategory>(unwrapResponse(res.data), ['items', 'data']);
  },

  async getBrands(): Promise<Brand[]> {
    const res = await apiClient.get('/catalog/brands');
    return normalizeArray<Brand>(unwrapResponse(res.data), ['items', 'brands', 'data']);
  },

  async getMotorcycleModels(): Promise<MotorcycleModel[]> {
    const res = await apiClient.get('/catalog/motorcycle-models');
    const rawList = normalizeArray<MotorcycleModel | string>(unwrapResponse(res.data), [
      'items',
      'models',
      'motorcycleModels',
      'data',
    ]);

    return rawList.map((item, idx) => {
      if (typeof item === 'string') {
        return {
          id: `${idx}-${item}`,
          name: item,
          title: item,
          slug: item,
        };
      }
      const label = item.name || item.title || String(idx);
      return {
        ...item,
        id: item.id || `${idx}-${label}`,
        name: label,
        title: label,
        slug: item.slug || item.id || label,
      };
    });
  },

  async getProducts(params: ProductQueryParams = {}): Promise<PaginatedProducts> {
    const cleanParams: Record<string, string | number> = {};
    if (params.page) cleanParams.page = params.page;
    if (params.limit) cleanParams.limit = params.limit;
    const effectiveSearch = params.search?.trim() || params.motorcycleModel?.trim();
    if (effectiveSearch) cleanParams.search = effectiveSearch;
    if (params.category) cleanParams.categorySlug = params.category;
    if (params.brand) cleanParams.brandSlug = params.brand;
    if (params.sort) cleanParams.sortBy = params.sort;

    const res = await apiClient.get('/products', { params: cleanParams });
    const raw = unwrapResponse<unknown>(res.data);

    if (Array.isArray(raw)) {
      return {
        items: raw as Product[],
        total: raw.length,
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        totalPages: 1,
      };
    }

    const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const items = normalizeArray<Product>(obj, ['items', 'products', 'data']);
    const meta = (obj.meta && typeof obj.meta === 'object' ? obj.meta : obj) as Record<
      string,
      unknown
    >;

    const total = Number(meta.total ?? items.length);
    const page = Number(meta.page ?? params.page ?? 1);
    const limit = Number(meta.limit ?? params.limit ?? 20);
    const totalPages = Number(meta.totalPages ?? (limit > 0 ? Math.ceil(total / limit) : 1));

    return { items, total, page, limit, totalPages };
  },

  async getProductBySlug(slug: string): Promise<Product> {
    const res = await apiClient.get(`/products/${encodeURIComponent(slug)}`);
    const raw = unwrapResponse<Product | { product: Product }>(res.data);
    if (raw && typeof raw === 'object' && 'product' in raw && raw.product) {
      return raw.product;
    }
    return raw as Product;
  },

  async getContactSettings(): Promise<ContactSettings> {
    const res = await apiClient.get('/catalog/contact-settings');
    return unwrapResponse<ContactSettings>(res.data);
  },

  async getFooterSocials(): Promise<FooterSocial[]> {
    const res = await apiClient.get('/catalog/footer-socials');
    return normalizeArray<FooterSocial>(unwrapResponse(res.data), ['items', 'socials', 'data']);
  },
};
