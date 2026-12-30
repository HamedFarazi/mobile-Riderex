export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.trim() || 'https://riderex.ir/api/v1';
export const WEB_BASE_URL = 'https://riderex.ir';
export const APP_SCHEME = 'riderex';

export const DEFAULT_SHOWROOM_MODEL_SLUG = 'click2';

export interface ShowroomModelOption {
  slug: string;
  label: string;
}

export const SHOWROOM_MODELS: ShowroomModelOption[] = [
  { slug: 'click2', label: 'کلیک (Click 2)' },
];

/**
 * Builds the 3D installation viewer URL for a given motorcycle model slug.
 * Defaults to "click2" and can be switched dynamically as more models are added.
 */
export function getShowroomUrl(modelSlug: string = DEFAULT_SHOWROOM_MODEL_SLUG): string {
  const cleanSlug = encodeURIComponent(modelSlug.trim() || DEFAULT_SHOWROOM_MODEL_SLUG);
  return `${WEB_BASE_URL}/installation-viewer/${cleanSlug}`;
}

export const PAYMENT_DEEP_LINK_PATH = 'payment/result';
export const PAYMENT_DEEP_LINK_URI = `${APP_SCHEME}://${PAYMENT_DEEP_LINK_PATH}`;
