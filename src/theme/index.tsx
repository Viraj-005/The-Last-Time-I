import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─────────────────────────────────────────────────────────
// PALETTE
// ─────────────────────────────────────────────────────────
export const palette = {
  dark: {
    bgPrimary:      '#0C0C0A',
    bgSurface1:     '#141412',
    bgSurface2:     '#1C1C19',
    border:         '#2A2A26',
    borderStrong:   '#3A3A35',
    textPrimary:    '#F2F0E8',
    textSecondary:  '#A8A49A',
    textMuted:      '#5C5A54',
    accent:         '#C9A96E',
    accentDim:      '#9A7A48',
    accentSurface:  '#211C12',
    accentGlow:     'rgba(201, 169, 110, 0.10)',
    statusGreen:    '#5CB87A',
    statusGreenBg:  '#0E1F14',
    statusYellow:   '#D4954A',
    statusYellowBg: '#1F1508',
    statusRed:      '#C95F5F',
    statusRedBg:    '#1F0A0A',
  },
  light: {
    bgPrimary:      '#F7F5F0',
    bgSurface1:     '#FFFFFF',
    bgSurface2:     '#EEECe7',
    border:         '#E0DDD5',
    borderStrong:   '#C8C4BA',
    textPrimary:    '#1C1B18',
    textSecondary:  '#5C574E',
    textMuted:      '#9C9890',
    accent:         '#8B6120',
    accentDim:      '#6A4A18',
    accentSurface:  '#F5EDD8',
    accentGlow:     'rgba(139, 97, 32, 0.10)',
    statusGreen:    '#3A8A58',
    statusGreenBg:  '#EAF5EE',
    statusYellow:   '#A66B2A',
    statusYellowBg: '#FEF3E4',
    statusRed:      '#A04040',
    statusRedBg:    '#FDEAEA',
  },
};

export const typography = {
  fonts: { display: 'Outfit', body: 'Outfit', mono: 'JetBrainsMono' },
  sizes: { textXs: 11, textSm: 13, textBase: 15, textMd: 17, textLg: 22, textXl: 28, text2xl: 36, monoSm: 12, monoLg: 32 },
  weights: { regular: '400', medium: '500', semiBold: '600', bold: '700', extraBold: '800' } as const,
};

export const shape = { radius: { xs: 6, sm: 10, md: 16, lg: 22, xl: 30, pill: 999 }, minTouchTarget: 44 };

export const shadows = {
  dark: { card: undefined, subtle: undefined },
  light: {
    card: { shadowColor: '#1C1B18', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 10, elevation: 3 },
    subtle: { shadowColor: '#1C1B18', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  },
};

export const animation = {
  springConfig: { tension: 180, friction: 12 },
  transitionDuration: 280,
  cardStaggerDelay: 40,
  cardFadeDuration: 200,
  counterResetDuration: 700,
  bottomSheetDuration: 320,
  successCheckmarkDuration: 500,
  statusBarDuration: 400,
};

// ─────────────────────────────────────────────────────────
// CONTEXT & PROVIDER
// ─────────────────────────────────────────────────────────

type ThemeMode = 'system' | 'light' | 'dark';
type DateFormat = 'MMM D' | 'D/M/Y' | 'M/D/Y';
type SortMode = 'Most Overdue' | 'Alphabetical' | 'Recently Added';

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  dateFormat: DateFormat;
  setDateFormat: (format: DateFormat) => void;
  sortMode: SortMode;
  setSortMode: (mode: SortMode) => void;
  colors: typeof palette.dark;
  typography: typeof typography;
  shape: typeof shape;
  shadows: typeof shadows.dark;
  animation: typeof animation;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');
  const [dateFormat, setDateFormat] = useState<DateFormat>('MMM D');
  const [sortMode, setSortMode] = useState<SortMode>('Most Overdue');

  useEffect(() => {
    // Load saved settings
    AsyncStorage.getItem('theme_mode').then((saved) => {
      if (saved) setMode(saved as ThemeMode);
    });
    AsyncStorage.getItem('date_format').then((saved) => {
      if (saved) setDateFormat(saved as DateFormat);
    });
    AsyncStorage.getItem('sort_mode').then((saved) => {
      if (saved) setSortMode(saved as SortMode);
    });
  }, []);

  const handleSetMode = (newMode: ThemeMode) => {
    setMode(newMode);
    AsyncStorage.setItem('theme_mode', newMode);
  };

  const handleSetDateFormat = (newFormat: DateFormat) => {
    setDateFormat(newFormat);
    AsyncStorage.setItem('date_format', newFormat);
  };

  const handleSetSortMode = (newSort: SortMode) => {
    setSortMode(newSort);
    AsyncStorage.setItem('sort_mode', newSort);
  };

  const isDark = mode === 'system' ? systemColorScheme === 'dark' : mode === 'dark';
  const colors = isDark ? palette.dark : palette.light;
  const currentShadows = isDark ? shadows.dark : shadows.light;

  const value = {
    mode,
    setMode: handleSetMode,
    dateFormat,
    setDateFormat: handleSetDateFormat,
    sortMode,
    setSortMode: handleSetSortMode,
    colors,
    typography,
    shape,
    shadows: currentShadows,
    animation,
    isDark,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useAppTheme must be used within an AppThemeProvider');
  return context;
};
