import { Pressable, PressableProps, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from './themed-text';

export interface ThemeGumbProps extends PressableProps {
  title: string;
}

export function ThemeGumb({ title, style, ...props }: ThemeGumbProps) {
  const theme = useTheme();
  return (
    <Pressable
      style={(state) => [
        styles.gumb,
        { backgroundColor: theme.primary },
        state.pressed && styles.pressed,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      <ThemedText style={[styles.tekst, { color: theme.onPrimary }]}>{title}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gumb: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  tekst: {
    fontSize: 16,
    fontWeight: '600',
  },
});