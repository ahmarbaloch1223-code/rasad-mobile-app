import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';

import {
  darkColors,
  lightColors,
  typography,
  spacing,
  radius,
  zIndex,
  durations,
  breakpoints,
} from './tokens';

export type ThemeMode = 'light' | 'dark' | 'system';
export type Theme = {
  mode: ThemeMode;
  isDark: boolean;
  colors: typeof lightColors | typeof darkColors;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
  zIndex: typeof zIndex;
  durations: typeof durations;
  breakpoints: typeof breakpoints;
};

const ThemeContext = createContext<(Theme & { setMode: (mode: ThemeMode) => void }) | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');

  useEffect(() => {
    void AsyncStorage.getItem('theme.mode')
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') setMode(saved);
      })
      .catch((error: unknown) => {
        console.error('Unable to load saved theme preference.', error);
      });
  }, []);

  const setPersistedMode = useCallback((nextMode: ThemeMode) => {
    setMode(nextMode);
    void AsyncStorage.setItem('theme.mode', nextMode).catch((error: unknown) => {
      console.error('Unable to save theme preference.', error);
    });
  }, []);

  const resolvedMode = mode === 'system' ? (systemScheme ?? 'light') : mode;
  const value = useMemo(
    () => ({
      mode,
      isDark: resolvedMode === 'dark',
      setMode: setPersistedMode,
      colors: resolvedMode === 'dark' ? darkColors : lightColors,
      typography,
      spacing,
      radius,
      zIndex,
      durations,
      breakpoints,
    }),
    [mode, resolvedMode, setPersistedMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme & { setMode: (mode: ThemeMode) => void } {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside ThemeProvider');
  return theme;
}
