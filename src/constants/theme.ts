/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#153536',
    background: '#F3F8F7',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E1F2EF',
    textSecondary: '#5D7371',
    primary: '#A1E2DA',
    primaryStrong: '#126B66',
    primaryContainer: '#D9F3EE',
    onPrimary: '#123B3E',
    tint: '#A1E2DA',
    icon: '#126B66',
    tabIconDefault: '#718885',
    tabIconSelected: '#126B66',
    border: '#DCE9E6',
    shadow: '#173F3B',
    danger: '#C53D4B',
    success: '#27785D',
  },
  dark: {
    text: '#EAF5F3',
    background: '#101B1C',
    backgroundElement: '#192829',
    backgroundSelected: '#243A3A',
    textSecondary: '#A0B7B3',
    primary: '#A1E2DA',
    primaryStrong: '#A1E2DA',
    primaryContainer: '#1C4542',
    onPrimary: '#102F2D',
    tint: '#A1E2DA',
    icon: '#A1E2DA',
    tabIconDefault: '#9BB0AD',
    tabIconSelected: '#A1E2DA',
    border: '#304443',
    shadow: '#000000',
    danger: '#FF8A91',
    success: '#73D4AA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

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

export const BottomTabInset = 56;
export const MaxContentWidth = 800;
