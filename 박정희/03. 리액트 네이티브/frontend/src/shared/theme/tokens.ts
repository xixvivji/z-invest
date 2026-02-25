const colors = {
  primary: '#a6e43a',
  backgroundLight: '#f7f8f6',
  backgroundDark: '#1b2111',
  cardLight: '#ffffff',
  cardDark: '#0f172a',
  text: '#111827',
  mutedText: '#6b7280',
  border: '#e5e7eb',
  divider: '#d9dfd1',
  success: '#16a34a',
  danger: '#ef4444',
  warning: '#f59e0b',
  white: '#ffffff',
  black: '#000000',
} as const;

const legacyColor = {
  background: colors.backgroundLight,
  surface: colors.cardLight,
  text: colors.text,
  mutedText: colors.mutedText,
  border: colors.border,
  primary: colors.primary,
  onPrimary: '#1f2a0d',
  disabled: '#cbd5c0',
} as const;

export const tokens = {
  colors,
  color: legacyColor,
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  radius: {
    md: 12,
    lg: 18,
    xl: 24,
    full: 999,
    sm: 8,
  },
} as const;
