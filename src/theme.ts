import { MD3LightTheme as PaperLightTheme, MD3DarkTheme as PaperDarkTheme } from 'react-native-paper';
import { DefaultTheme as NavigationLightTheme, DarkTheme as NavigationDarkTheme } from '@react-navigation/native';

export type ThemeMode = 'light' | 'dark';

export type AppPalette = {
  background: string;
  surface: string;
  card: string;
  text: string;
  mutedText: string;
  border: string;
  elevated: string;
};

const darkPalette: AppPalette = {
  background: '#07070b',
  surface: 'rgba(255,255,255,0.03)',
  card: 'rgba(255,255,255,0.03)',
  text: '#e6eef7',
  mutedText: '#9aa0b4',
  border: 'rgba(255,255,255,0.06)',
  elevated: 'rgba(12,14,18,0.95)',
};

const lightPalette: AppPalette = {
  background: '#f5f7fb',
  surface: '#ffffff',
  card: '#ffffff',
  text: '#172033',
  mutedText: '#5d677d',
  border: 'rgba(23,32,51,0.08)',
  elevated: '#ffffff',
};

export function getAppPalette(mode: ThemeMode): AppPalette {
  return mode === 'dark' ? darkPalette : lightPalette;
}

export function getPaperTheme(mode: ThemeMode) {
  const palette = getAppPalette(mode);
  const baseTheme = mode === 'dark' ? PaperDarkTheme : PaperLightTheme;

  return {
    ...baseTheme,
    dark: mode === 'dark',
    colors: {
      ...baseTheme.colors,
      primary: '#7C5CFF',
      accent: '#4DD0E1',
      background: palette.background,
      surface: palette.surface,
      text: palette.text,
      placeholder: palette.mutedText,
      backdrop: mode === 'dark' ? 'rgba(0,0,0,0.65)' : 'rgba(23,32,51,0.2)',
      notification: '#FF6B6B',
    },
  };
}

export function getNavigationTheme(mode: ThemeMode) {
  const palette = getAppPalette(mode);
  const baseTheme = mode === 'dark' ? NavigationDarkTheme : NavigationLightTheme;

  return {
    ...baseTheme,
    dark: mode === 'dark',
    colors: {
      ...baseTheme.colors,
      primary: '#7C5CFF',
      background: palette.background,
      card: mode === 'dark' ? 'rgba(12,14,18,0.95)' : '#ffffff',
      text: palette.text,
      border: palette.border,
      notification: '#FF6B6B',
    },
  };
}

export const lightTheme = getPaperTheme('light');
export const darkTheme = getPaperTheme('dark');

export const lightNavigationTheme = getNavigationTheme('light');
export const darkNavigationTheme = getNavigationTheme('dark');

export default darkTheme;
