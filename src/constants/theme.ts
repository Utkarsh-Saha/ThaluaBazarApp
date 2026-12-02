import { Platform } from 'react-native';

export const COLORS = {
  // Brand Greens
  primary: '#146B45', // Forest Green (dominant brand color)
  primaryDark: '#0E4E32',
  freshLeaf: '#2E8B57', // Fresh Leaf Green (secondary actions & supporting icons)
  softSage: '#E8F2EB', // Soft Sage (selected filters, info sections, subtle backgrounds)
  primaryLight: '#E8F2EB',
  primaryBorder: 'rgba(20, 107, 69, 0.22)',
  primaryGlow: 'rgba(20, 107, 69, 0.12)',

  // Turmeric Gold Accent
  gold: '#E5A52B', // Turmeric Gold (promotions, highlights, notification/cart badges)
  goldDark: '#9A670A', // High-contrast gold text on light backgrounds
  goldLight: '#FDF5E4',
  goldBorder: 'rgba(229, 165, 43, 0.35)',

  // Backwards-compatible accent aliases
  secondary: '#E5A52B',
  secondaryLight: '#FDF5E4',
  accent: '#E5A52B',
  accentLight: '#FDF5E4',

  // Surfaces & Canvas
  background: '#FFF9EF', // Warm Cream (primary application background)
  surface: '#FFFFFF', // Pure White (cards, inputs, modals, headers)
  card: '#FFFFFF',
  surfaceTint: '#F5EFE2', // Warm neutral for skeletons & disabled fills

  // Typography
  text: '#24312B', // Charcoal
  textSecondary: '#7B8790', // Muted Grey
  textMuted: '#7B8790', // Muted Grey
  textInverse: '#FFFFFF',

  // Borders
  border: '#E4EAE5', // Border Grey
  borderLight: '#E4EAE5',
  borderStrong: '#CFD8D1',

  // Semantic Status
  success: '#146B45',
  successLight: '#E8F2EB',
  successBorder: '#B9D9C6',

  warning: '#E5A52B',
  warningDark: '#9A670A',
  warningLight: '#FDF5E4',
  warningBorder: '#F2D694',

  error: '#C93B3B',
  errorLight: '#FDEEEE',
  errorBorder: '#F5C4C4',

  info: '#2E8B57',
  infoLight: '#E8F2EB',

  // Cultural Accent (use sparingly in minimal Gamusa motifs only)
  gamusaRed: '#B8292F',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADIUS = {
  xs: 6,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
};

export const FONT_FAMILY = {
  sans: Platform.select({
    web: 'Inter, "Noto Sans Assamese", "Noto Sans Bengali", system-ui, -apple-system, sans-serif',
    default: undefined,
  }),
};

export const TYPOGRAPHY = {
  pageHeading: {
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800' as const,
    letterSpacing: -0.4,
    color: COLORS.text,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  sectionHeading: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
    color: COLORS.text,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  productName: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700' as const,
    color: COLORS.text,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400' as const,
    color: COLORS.text,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  secondary: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
    color: COLORS.textSecondary,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  button: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700' as const,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  caption: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600' as const,
    color: COLORS.textSecondary,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
};

export const SHADOWS = {
  sm: {
    shadowColor: '#24312B',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  md: {
    shadowColor: '#24312B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  lg: {
    shadowColor: '#24312B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
  },
};
