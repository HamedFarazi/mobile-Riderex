import { WEB_BASE_URL } from '@/config/constants';
import { Product } from '@/types/api.types';

/**
 * Resolves relative media paths (e.g., "/uploads/...") against riderex.ir.
 */
export function resolveMediaUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${WEB_BASE_URL}${normalizedPath}`;
}

/**
 * Extracts all image URLs from a product object.
 */
export function getProductImages(product: Product): string[] {
  const urls: string[] = [];

  const pushIfValid = (raw?: string | null) => {
    const resolved = resolveMediaUrl(raw);
    if (resolved && !urls.includes(resolved)) {
      urls.push(resolved);
    }
  };

  pushIfValid(product.imageUrl);
  pushIfValid(product.image);
  pushIfValid(product.thumbnail);

  if (Array.isArray(product.images)) {
    for (const img of product.images) {
      if (typeof img === 'string') {
        pushIfValid(img);
      } else if (img && typeof img === 'object') {
        pushIfValid(img.url ?? img.imageUrl ?? img.path);
      }
    }
  }

  return urls;
}

/**
 * Normalizes product price and optional compare-at (original) price.
 */
export function getProductPricing(product: Product): {
  finalPrice: number;
  compareAtPrice: number | null;
  discountPercent: number | null;
} {
  const basePrice = Number(product.originalPrice ?? product.price ?? 0);
  const discounted = product.salePrice ?? product.discountPrice ?? null;

  if (discounted !== null && discounted !== undefined && Number(discounted) > 0 && Number(discounted) < basePrice) {
    const finalPrice = Number(discounted);
    const discountPercent = Math.round(((basePrice - finalPrice) / basePrice) * 100);
    return {
      finalPrice,
      compareAtPrice: basePrice,
      discountPercent: discountPercent > 0 ? discountPercent : null,
    };
  }

  return {
    finalPrice: Number(product.price ?? basePrice ?? 0),
    compareAtPrice: null,
    discountPercent: null,
  };
}

export function isProductAvailable(product: Product): boolean {
  if (typeof product.inStock === 'boolean') return product.inStock;
  if (typeof product.isAvailable === 'boolean') return product.isAvailable;
  if (typeof product.stock === 'number') return product.stock > 0;
  return true;
}
