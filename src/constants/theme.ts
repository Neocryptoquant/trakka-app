// Color scheme based on the design mockups
export const colors = {
  primary: '#0A5C5C', // Dark teal/green from background
  secondary: '#00E5CC', // Cyan accent
  background: '#0D1F1F', // Very dark teal
  card: '#1A3535', // Dark card background
  cardLight: '#234444', // Lighter card variant

  success: '#06D6A0',
  warning: '#FFE66D',
  error: '#FF6B6B',
  info: '#4ECDC4',

  text: '#FFFFFF',
  textSecondary: '#A8DADC',
  textMuted: '#6B8585',

  border: '#2A4444',
  divider: '#1F3838',

  // Chart colors
  chartColors: [
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#FFE66D', // Yellow
    '#A8DADC', // Light blue
    '#06D6A0', // Green
    '#F1FAEE', // Off white
    '#118AB2', // Blue
    '#8D99AE', // Gray
  ],
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodyLarge: {
    fontSize: 18,
    fontWeight: '400' as const,
    lineHeight: 26,
  },
  caption: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  small: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
};
