/**
 * Design tokens for consistent UI.
 */
export const Colors = {
  primary: '#0A66FF',
  primaryDark: '#0A4ECC',
  success: '#16A34A',
  danger: '#DC2626',
  warning: '#F59E0B',
  background: '#0B1220',
  surface: '#111A2E',
  card: '#1B2540',
  textPrimary: '#FFFFFF',
  textSecondary: '#A3B0C7',
  border: '#2A3656',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: Colors.textPrimary },
  h2: { fontSize: 22, fontWeight: '600' as const, color: Colors.textPrimary },
  h3: { fontSize: 18, fontWeight: '600' as const, color: Colors.textPrimary },
  body: { fontSize: 14, color: Colors.textPrimary },
  caption: { fontSize: 12, color: Colors.textSecondary },
} as const;

export const Radius = {
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
} as const;
