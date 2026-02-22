/**
 * SignBridge Design System
 * Modern, accessible UI tokens
 */

export const colors = {
  // Primary - Deep indigo/violet
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  primaryLight: '#818CF8',
  primaryMuted: 'rgba(99, 102, 241, 0.15)',

  // Accent - Teal for recognition mode
  accent: '#14B8A6',
  accentDark: '#0D9488',
  accentMuted: 'rgba(20, 184, 166, 0.15)',

  // Secondary - Amber for reverse mode
  secondary: '#F59E0B',
  secondaryDark: '#D97706',
  secondaryMuted: 'rgba(245, 158, 11, 0.15)',

  // Neutrals
  background: '#0F172A',
  surface: '#1E293B',
  surfaceElevated: '#334155',
  surfaceMuted: 'rgba(30, 41, 59, 0.6)',

  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',

  // Status
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Overlays
  overlay: 'rgba(15, 23, 42, 0.85)',
  overlayLight: 'rgba(255, 255, 255, 0.05)',
} as const;

export const gradients = {
  primary: ['#6366F1', '#8B5CF6'] as const,
  accent: ['#14B8A6', '#06B6D4'] as const,
  secondary: ['#F59E0B', '#F97316'] as const,
  background: ['#0F172A', '#1E293B', '#0F172A'] as const,
  card: ['rgba(30, 41, 59, 0.8)', 'rgba(51, 65, 85, 0.6)'] as const,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const typography = {
  hero: { fontSize: 36, fontWeight: '800' as const, letterSpacing: -1 },
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 22, fontWeight: '600' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const },
  bodySmall: { fontSize: 14, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
  label: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.5 },
} as const;

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
} as const;
