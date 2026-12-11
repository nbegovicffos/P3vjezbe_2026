import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '@/constants/theme';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  theme: (typeof Colors)[ResolvedTheme];
  isReady: boolean;
  preferenceError: string | null;
  setMode: (mode: ThemeMode) => Promise<void>;
}

const STORAGE_KEY = 'p3-theme-mode';
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeModeProvider({ children }: { children: React.ReactNode }) {
  const systemTheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [isReady, setIsReady] = useState(false);
  const [preferenceError, setPreferenceError] = useState<string | null>(null);
  const resolvedTheme: ResolvedTheme =
    mode === 'system' ? systemTheme ?? 'light' : mode;

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((savedMode) => {
        if (active && (savedMode === 'light' || savedMode === 'dark' || savedMode === 'system')) {
          setModeState(savedMode);
        }
      })
      .catch(() => {
        if (active) setPreferenceError('Postavku izgleda nije moguće učitati.');
      })
      .finally(() => {
        if (active) setIsReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      Appearance.setColorScheme(mode === 'system' ? 'auto' : mode);
    }
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.colorScheme = resolvedTheme;
      document.body.style.backgroundColor = Colors[resolvedTheme].background;
    }
  }, [mode, resolvedTheme]);

  const setMode = useCallback(async (nextMode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, nextMode);
      setModeState(nextMode);
      setPreferenceError(null);
    } catch {
      setPreferenceError('Promjenu izgleda nije moguće spremiti. Pokušajte ponovno.');
    }
  }, []);

  const value = useMemo(
    () => ({
      mode,
      resolvedTheme,
      theme: Colors[resolvedTheme],
      isReady,
      preferenceError,
      setMode,
    }),
    [isReady, mode, preferenceError, resolvedTheme, setMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeMode(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useThemeMode must be used within ThemeModeProvider');
  return context;
}
