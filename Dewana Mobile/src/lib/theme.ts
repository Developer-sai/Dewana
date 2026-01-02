// Dewana Mobile Theme Configuration
// Ported from web app's index.css and tailwind.config.ts

export const colors = {
  // Brand Colors (Dewana Heritage)
  brandOrange: '#FF7A3D',      // hsl(18, 100%, 60%)
  brandOrangeHover: '#FF6B26', // hsl(18, 100%, 55%)
  brandOrangeLight: '#FFE5D9', // hsl(18, 100%, 90%)
  brandOrangeDark: '#CC4A00',  // hsl(18, 100%, 40%)

  brandMagenta: '#D81E5B',     // hsl(338, 76%, 49%)
  brandMagentaHover: '#C21A52',
  brandMagentaLight: '#FADCE6',

  brandGold: '#F5A623',        // hsl(36, 90%, 62%)
  brandGoldHover: '#E69A1E',
  brandGoldLight: '#FEF3DB',

  // Complementary Colors
  brandEmerald: '#249866',     // hsl(158, 64%, 40%)
  brandBlue: '#1A73E8',        // hsl(215, 80%, 50%)
  brandRose: '#F097AC',        // hsl(350, 80%, 72%)

  // Semantic Colors
  success: '#249866',
  warning: '#F5A623',
  error: '#EB4D4D',
  info: '#1A73E8',

  // White/Black
  white: '#FFFFFF',
  black: '#000000',
};

export const darkTheme = {
  // Background Hierarchy
  bgPrimary: '#13141A',
  bgSecondary: '#1A1B23',
  bgTertiary: '#21222C',
  bgHover: '#2A2B35',

  // Text Colors
  textPrimary: '#F0F0F2',
  textSecondary: '#AFAFB5',
  textTertiary: '#868690',
  textDisabled: '#62626A',

  // Borders
  border: '#3d3d47',
  borderLight: '#2A2B35',

  // Card
  card: '#1A1B23',
  cardBorder: 'rgba(255, 255, 255, 0.1)',
};

export const lightTheme = {
  // Background Hierarchy
  bgPrimary: '#F8F8FA',
  bgSecondary: '#F0F0F3',
  bgTertiary: '#E8E8EB',
  bgHover: '#DDDDE0',

  // Text Colors
  textPrimary: '#18181B',
  textSecondary: '#62626A',
  textTertiary: '#868690',
  textDisabled: '#AFAFB5',

  // Borders
  border: '#CCCCCC',
  borderLight: '#E0E0E0',

  // Card
  card: '#FFFFFF',
  cardBorder: 'rgba(0, 0, 0, 0.1)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
};

export const borderRadius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
};

export const fontWeight = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

// Get theme based on mode
export const getTheme = (isDark: boolean) => {
  return isDark ? darkTheme : lightTheme;
};

export default {
  colors,
  darkTheme,
  lightTheme,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
  getTheme,
};
