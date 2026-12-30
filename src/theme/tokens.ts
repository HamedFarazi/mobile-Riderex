export const colors = {
  // Brand
  primary: '#D90416',
  primaryHover: '#B80312',
  primaryMuted: 'rgba(217, 4, 22, 0.14)',
  primaryBorder: 'rgba(217, 4, 22, 0.35)',

  // Dark Surfaces (Figma-inspired obsidian & slate depth)
  background: '#0B0B0D',
  surface: '#15171F',
  surfaceElevated: '#1D202B',
  surfaceHighlight: '#252936',

  // Borders
  border: 'rgba(255, 255, 255, 0.08)',
  borderSubtle: 'rgba(255, 255, 255, 0.05)',

  // Text
  textPrimary: '#F5F5F7',
  textSecondary: '#A1A1AA',
  textMuted: '#6E6E7A',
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
