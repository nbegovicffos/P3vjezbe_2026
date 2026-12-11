import React, { useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet } from 'react-native';
import { Href, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';
import { useTheme } from '@/hooks/use-theme';

// Definiramo props koje komponenta prima
export interface AnimatedFABProps {
  href: Href;
  text: string;
  icon?: string; // Opcionalni emoji ili ikona (default je '➕')
}

export function AnimatedFAB({ href, text, icon = '➕' }: AnimatedFABProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  
  const [scaleAnim] = useState(() => new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 1.5,
      useNativeDriver: Platform.OS !== 'web',
      speed: 10,
      bounciness: 10,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: Platform.OS !== 'web',
      speed: 10,
      bounciness: 10,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.fabContainer,
        { bottom: insets.bottom + 24 },
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      <Pressable
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => router.push(href)}
      >
        <ThemedText style={[styles.fabIcon, { color: theme.onPrimary }]}>{icon}</ThemedText>
        <ThemedText style={[styles.fabText, { color: theme.onPrimary }]}>{text}</ThemedText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fabContainer: {
    position: 'absolute',
    right: 20,
    zIndex: 99,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#126B66',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
  },
  fabIcon: {
    fontSize: 18,
    lineHeight: 22,
  },
  fabText: {
    fontSize: 15,
    fontWeight: '600',
  },
});