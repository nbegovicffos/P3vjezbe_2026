import { ThemedText } from '@/components/themed-text';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuth } from '@/context/authContext';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logout();
      router.replace('/login');
    } catch {
      setLogoutError('Odjava nije uspjela. Pokušajte ponovno.');
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.four, paddingBottom: insets.bottom + Spacing.five },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <View style={styles.topBar}>
          <View style={styles.brand}>
            <View style={[styles.brandMark, { backgroundColor: theme.primary }]}>
              <ThemedText style={[styles.brandLetter, { color: theme.onPrimary }]}>P3</ThemedText>
            </View>
            <View>
              <ThemedText style={styles.brandName}>P3 vježbe</ThemedText>
              <ThemedText style={[styles.brandCaption, { color: theme.textSecondary }]}>
                PROGRAMIRANJE 3
              </ThemedText>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.logoutButton, { borderColor: theme.border }]}
            onPress={handleLogout}
            accessibilityRole="button"
          >
            <Ionicons name="log-out-outline" size={18} color={theme.textSecondary} />
            <ThemedText style={[styles.logoutText, { color: theme.textSecondary }]}>
              Odjava
            </ThemedText>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.hero,
            {
              backgroundColor: theme.primaryContainer,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={styles.heroCopy}>
            <View style={[styles.eyebrow, { backgroundColor: theme.backgroundElement }]}>
              <View style={[styles.statusDot, { backgroundColor: theme.primaryStrong }]} />
              <ThemedText style={[styles.eyebrowText, { color: theme.primaryStrong }]}>
                STUDENTI I KOLEGIJI
              </ThemedText>
            </View>
            <ThemedText style={styles.heroTitle}>Dobrodošli natrag.</ThemedText>
            <ThemedText style={[styles.heroText, { color: theme.textSecondary }]}>
              Jednostavnije upravljajte studentima, kolegijima i upisima — sve na jednom mjestu.
            </ThemedText>
          </View>
          <View style={[styles.heroIcon, { backgroundColor: theme.primary }]}>
            <Ionicons name="people-outline" size={30} color={theme.onPrimary} />
            <View
              style={[
                styles.heroIconBadge,
                { backgroundColor: theme.primaryContainer, borderColor: theme.primary },
              ]}
            >
              <Ionicons name="book-outline" size={14} color={theme.primaryStrong} />
            </View>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <ThemedText style={styles.sectionTitle}>Brzi pristup</ThemedText>
            <ThemedText style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>
              Odaberite što želite urediti
            </ThemedText>
          </View>
          <Ionicons name="arrow-down-outline" size={18} color={theme.textSecondary} />
        </View>

        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={[
              styles.actionCard,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}
            onPress={() => router.push('/osoba-list')}
            activeOpacity={0.78}
            accessibilityRole="button"
          >
            <View style={[styles.actionIcon, { backgroundColor: theme.primaryContainer }]}>
              <Ionicons name="people-outline" size={23} color={theme.primaryStrong} />
            </View>
            <View style={styles.actionCopy}>
              <ThemedText style={styles.actionTitle}>Studenti</ThemedText>
              <ThemedText style={[styles.actionDescription, { color: theme.textSecondary }]}>
                Pregled, izmjena i upisi
              </ThemedText>
            </View>
            <Ionicons name="arrow-forward" size={18} color={theme.primaryStrong} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionCard,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}
            onPress={() => router.push('/kolegij-list')}
            activeOpacity={0.78}
            accessibilityRole="button"
          >
            <View style={[styles.actionIcon, { backgroundColor: theme.primaryContainer }]}>
              <Ionicons name="book-outline" size={23} color={theme.primaryStrong} />
            </View>
            <View style={styles.actionCopy}>
              <ThemedText style={styles.actionTitle}>Kolegiji</ThemedText>
              <ThemedText style={[styles.actionDescription, { color: theme.textSecondary }]}>
                Sadržaj kolegija i studenti
              </ThemedText>
            </View>
            <Ionicons name="arrow-forward" size={18} color={theme.primaryStrong} />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.preferencesCard,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}
        >
          <View style={styles.preferencesCopy}>
            <ThemedText style={styles.preferencesTitle}>Izgled aplikacije</ThemedText>
            <ThemedText style={[styles.preferencesDescription, { color: theme.textSecondary }]}>
              Odaberite temu koja vam najviše odgovara.
            </ThemedText>
          </View>
          <ThemeToggle />
        </View>

        {logoutError ? (
          <ThemedText style={[styles.logoutError, { color: theme.danger }]}>
            {logoutError}
          </ThemedText>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
  },
  container: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.four,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    marginBottom: Spacing.two,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLetter: {
    fontSize: 15,
    fontWeight: '800',
  },
  brandName: {
    fontSize: 17,
    fontWeight: '700',
  },
  brandCaption: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 2,
  },
  logoutButton: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 13,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '600',
  },
  hero: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 28,
    borderWidth: 1,
    padding: Spacing.four,
    paddingBottom: Spacing.three,
    minHeight: 210,
  },
  heroCopy: {
    maxWidth: 500,
    paddingRight: 48,
  },
  eyebrow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: Spacing.three,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  eyebrowText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -1,
    marginBottom: Spacing.two,
  },
  heroText: {
    maxWidth: 440,
    fontSize: 15,
    lineHeight: 23,
  },
  heroIcon: {
    position: 'absolute',
    right: 24,
    top: 28,
    width: 62,
    height: 62,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '8deg' }],
  },
  heroIconBadge: {
    position: 'absolute',
    right: -5,
    bottom: -5,
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 13,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.one,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: 13,
    marginTop: 3,
  },
  actionGrid: {
    gap: Spacing.three,
  },
  actionCard: {
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderRadius: 20,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCopy: {
    flex: 1,
    gap: 3,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  actionDescription: {
    fontSize: 13,
  },
  preferencesCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderRadius: 20,
  },
  preferencesCopy: {
    flex: 1,
    minWidth: 170,
    gap: 4,
  },
  preferencesTitle: {
    fontWeight: '700',
  },
  preferencesDescription: {
    fontSize: 12,
    lineHeight: 18,
  },
  logoutError: {
    fontSize: 13,
    textAlign: 'right',
  },
});
