/**
 * Design tokens for Dindevora.
 *
 * Colors are defined for light and dark mode. Every key exists in both themes so
 * `ThemeColor` stays a simple union used by the themed primitives.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0E1020',
    textSecondary: '#6B7189',
    background: '#F4F5FB',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#EDEFF9',
    card: '#FFFFFF',
    border: '#E6E8F3',
    accent: '#6C4CF1',
    accentSoft: '#EDE9FE',
    income: '#0E9F6E',
    incomeSoft: '#E3F7EF',
    expense: '#E5484D',
    expenseSoft: '#FDE8EA',
    onAccent: '#FFFFFF',
  },
  dark: {
    text: '#F4F5FB',
    textSecondary: '#8C92A8',
    background: '#08090F',
    backgroundElement: '#141622',
    backgroundSelected: '#1E2133',
    card: '#141622',
    border: '#232739',
    accent: '#8B6CFF',
    accentSoft: '#241E45',
    income: '#34D399',
    incomeSoft: '#12291F',
    expense: '#FB7185',
    expenseSoft: '#2C1520',
    onAccent: '#FFFFFF',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type ColorScheme = keyof typeof Colors;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const BottomTabInset = 92;
export const MaxContentWidth = 720;
