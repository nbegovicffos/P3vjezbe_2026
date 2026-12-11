import { AuthProvider } from '@/context/authContext';
import { ThemeModeProvider, useThemeMode } from '@/context/themeContext';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <ThemeModeProvider>
      <AppNavigator />
    </ThemeModeProvider>
  );
}

function AppNavigator() {
  const { resolvedTheme, theme } = useThemeMode();
  const navigationTheme =
    resolvedTheme === 'dark'
      ? {
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            primary: theme.primaryStrong,
            background: theme.background,
            card: theme.backgroundElement,
            text: theme.text,
            border: theme.border,
          },
        }
      : {
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            primary: theme.primaryStrong,
            background: theme.background,
            card: theme.backgroundElement,
            text: theme.text,
            border: theme.border,
          },
        };

  return (
    <AuthProvider>
      <ThemeProvider value={navigationTheme}>
        <StatusBar
          style={resolvedTheme === 'dark' ? 'light' : 'dark'}
        />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="login" />
          <Stack.Screen name="registracija" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(stack)" />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}