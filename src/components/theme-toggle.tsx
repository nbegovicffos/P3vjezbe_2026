import { useThemeMode } from '@/context/themeContext';
import { useTheme } from '@/hooks/use-theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const theme = useTheme();
  const { mode, setMode, isReady, preferenceError } = useThemeMode();

  const renderOption = (nextMode: 'light' | 'dark', label: string, icon: 'sunny-outline' | 'moon-outline') => {
    const selected = mode === nextMode;
    return (
      <Pressable
        key={nextMode}
        accessibilityRole="button"
        accessibilityLabel={`Uključi ${label.toLocaleLowerCase()} način`}
        accessibilityState={{ selected, disabled: !isReady }}
        disabled={!isReady}
        onPress={() => void setMode(nextMode)}
        style={({ pressed }) => [
          styles.option,
          compact ? styles.compactOption : null,
          selected ? { backgroundColor: theme.primaryContainer } : null,
          pressed ? styles.pressed : null,
        ]}
      >
        <Ionicons
          name={icon}
          size={compact ? 17 : 16}
          color={selected ? theme.primaryStrong : theme.textSecondary}
        />
        {!compact ? (
          <ThemedText
            style={[
              styles.optionLabel,
              selected ? { color: theme.primaryStrong } : { color: theme.textSecondary },
            ]}
          >
            {label}
          </ThemedText>
        ) : null}
      </Pressable>
    );
  };

  return (
    <View>
      <View
        style={[
          styles.control,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
        ]}
        accessibilityRole="toolbar"
        accessibilityLabel="Izgled aplikacije"
      >
        {renderOption('light', 'Svijetli', 'sunny-outline')}
        {renderOption('dark', 'Tamni', 'moon-outline')}
      </View>
      {preferenceError ? (
        <ThemedText style={[styles.errorText, { color: theme.danger }]} accessibilityLiveRegion="polite">
          {preferenceError}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  control: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderWidth: 1,
    borderRadius: 16,
  },
  option: {
    height: 40,
    minWidth: 92,
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 10,
  },
  compactOption: {
    height: 34,
    minWidth: 36,
    paddingHorizontal: 8,
  },
  optionLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
  pressed: {
    opacity: 0.72,
  },
});
