export const colors = {
  // Brand
  primary: '#D90416',
  primaryLight: '#EF233C',
  primaryHover: '#B80312',
  primaryMuted: 'rgba(217, 4, 22, 0.16)',
  primaryBorder: 'rgba(217, 4, 22, 0.42)',

  // Light Surfaces (Clean White Riderex Palette)
  background: '#FFFFFF',
  surface: '#F4F5F8',
  surfaceElevated: '#ECEEF3',
  surfaceHighlight: '#E2E6EE',

  // Borders
  border: 'rgba(17, 19, 24, 0.10)',
  borderSubtle: 'rgba(17, 19, 24, 0.06)',

  // Text
  textPrimary: '#111318',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  textOnPrimary: '#FFFFFF',

  // Semantic
  success: '#16A34A',
  successMuted: 'rgba(22, 163, 74, 0.15)',
  warning: '#F59E0B',
  warningMuted: 'rgba(245, 158, 11, 0.15)',
  danger: '#EF4444',
  dangerMuted: 'rgba(239, 68, 68, 0.15)',
  info: '#3B82F6',
} as const;

export const fonts = {
  regular: 'Vazirmatn_400Regular',
  medium: 'Vazirmatn_500Medium',
  bold: 'Vazirmatn_700Bold',
  extraBold: 'Vazirmatn_800ExtraBold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;
