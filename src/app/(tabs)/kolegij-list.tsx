import { AnimatedFAB } from '@/components/animatedFAB';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ThemeToggle } from '@/components/theme-toggle';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { Kolegij } from '@/models/kolegij';
import { kolegijFacade } from '@/services/kolegijFacade';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';

export default function KolegijListScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();
  const router = useRouter();
  const [kolegiji, setKolegiji] = useState<Kolegij[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedKolegij, setSelectedKolegij] = useState<Kolegij | null>(null);

  const loadKolegiji = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      setKolegiji(await kolegijFacade.getKolegiji());
    } catch {
      setError('Greška pri dohvaćanju kolegija. Pokušajte ponovno.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadKolegiji();
    }, [loadKolegiji])
  );

  const filteredKolegiji = kolegiji.filter((kolegij) =>
    kolegij.naziv.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
  );

  const deleteKolegij = async () => {
    if (!selectedKolegij) return;
    try {
      const deleted = await kolegijFacade.deleteKolegij(selectedKolegij.sifra);
      if (deleted) {
        setSelectedKolegij(null);
        await loadKolegiji(true);
      } else {
        setError('Kolegij nije moguće obrisati.');
      }
    } catch {
      setError('Greška pri brisanju kolegija. Pokušajte ponovno.');
    } finally {
      setSelectedKolegij(null);
    }
  };

  const contentPlatformStyle = Platform.select({
    android: {
      paddingBottom: safeAreaInsets.bottom + BottomTabInset + 80,
    },
    ios: {
      paddingBottom: safeAreaInsets.bottom + BottomTabInset + 80,
    },
    web: {
      paddingBottom: Spacing.six,
    },
  });

  return (
    <View style={[styles.mainContainer, { backgroundColor: theme.background }]}>
      <ThemedView
        style={[
          styles.header,
          Platform.OS === 'ios' ? { paddingTop: safeAreaInsets.top } : null,
        ]}
      >
        <View style={styles.titleRow}>
          <ThemedText type="subtitle" style={styles.title}>
            Popis kolegija
          </ThemedText>
          <View style={styles.headerActions}>
            <ThemeToggle compact />
            <TouchableOpacity
              style={[styles.refreshButton, { backgroundColor: theme.primary }]}
              activeOpacity={0.8}
              onPress={() => void loadKolegiji(true)}
              disabled={refreshing}
            >
              <ThemedText style={[styles.refreshText, { color: theme.onPrimary }]}>Osvježi</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Pretraži naziv kolegija"
          placeholderTextColor={theme.textSecondary}
          returnKeyType="search"
          style={[
            styles.searchInput,
            {
              color: theme.text,
              backgroundColor: theme.backgroundElement,
              borderColor: theme.backgroundSelected,
            },
          ]}
        />
        {error ? (
          <TouchableOpacity onPress={() => void loadKolegiji(true)}>
            <ThemedText style={styles.errorText}>{error} Dodirnite za pokušaj ponovnog učitavanja.</ThemedText>
          </TouchableOpacity>
        ) : null}
      </ThemedView>

      <FlatList
        data={filteredKolegiji}
        keyExtractor={(kolegij) => String(kolegij.sifra)}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.cardWrapper}
            onPress={() =>
              router.push({
                pathname: '/(stack)/kolegij-edit',
                params: { sifra: String(item.sifra) },
              })
            }
          >
            <ThemedView style={styles.card}>
              <View style={styles.cardInfo}>
                <ThemedText style={styles.courseName} numberOfLines={2}>
                  {item.naziv}
                </ThemedText>
                <ThemedText style={styles.details}>
                  Šifra: #{item.sifra}
                  {item.brojECTS === undefined ? '' : ` · ${item.brojECTS} ECTS`}
                </ThemedText>
                <ThemedText style={styles.details}>Početak: {item.datumOd}</ThemedText>
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                activeOpacity={0.7}
                onPress={(event) => {
                  event.stopPropagation();
                  setSelectedKolegij(item);
                }}
              >
                <ThemedText style={styles.deleteText}>✕</ThemedText>
              </TouchableOpacity>
            </ThemedView>
          </TouchableOpacity>
        )}
        style={styles.list}
        contentContainerStyle={[styles.listContent, contentPlatformStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshing={refreshing}
        onRefresh={() => void loadKolegiji(true)}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.primaryStrong} />
            ) : (
              <ThemedText style={styles.emptyText}>
                {error ? 'Nije moguće učitati kolegije.' : 'Nema pronađenih kolegija.'}
              </ThemedText>
            )}
          </View>
        }
        ListFooterComponent={Platform.OS === 'web' ? <WebBadge /> : undefined}
      />

      <AnimatedFAB href="/kolegij-add" text="Dodaj kolegij" />

      <Modal
        transparent
        visible={selectedKolegij !== null}
        animationType="fade"
        onRequestClose={() => setSelectedKolegij(null)}
      >
        <View style={styles.modalOverlay}>
          <ThemedView style={styles.modalContent}>
            <ThemedText type="subtitle" style={styles.modalTitle}>
              Potvrda brisanja
            </ThemedText>
            <ThemedText style={styles.modalMessage}>
              Želite li obrisati kolegij „{selectedKolegij?.naziv}”? Ova se radnja ne može poništiti.
            </ThemedText>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setSelectedKolegij(null)}
              >
                <ThemedText>Odustani</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={() => void deleteKolegij()}
              >
                <ThemedText style={styles.confirmText}>Obriši</ThemedText>
              </TouchableOpacity>
            </View>
          </ThemedView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  header: {
    alignSelf: 'center',
    maxWidth: MaxContentWidth,
    width: '100%',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.five,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  refreshButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 12,
  },
  refreshText: {
    fontWeight: '600',
  },
  searchInput: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    marginBottom: Spacing.three,
  },
  errorText: {
    color: '#FF3B30',
    marginBottom: Spacing.three,
  },
  list: {
    alignSelf: 'center',
    flex: 1,
    maxWidth: MaxContentWidth,
    width: '100%',
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
  },
  cardWrapper: {
    marginBottom: Spacing.three,
    borderRadius: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.four,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(150, 150, 150, 0.12)',
  },
  cardInfo: {
    flex: 1,
    minWidth: 0,
    gap: Spacing.one,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
  },
  details: {
    fontSize: 12,
    opacity: 0.6,
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginLeft: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
  },
  deleteText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.six,
  },
  emptyText: {
    fontSize: 14,
    opacity: 0.6,
  },
  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    padding: Spacing.five,
    borderRadius: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: Spacing.two,
  },
  modalMessage: {
    lineHeight: 20,
    marginBottom: Spacing.five,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  modalButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: 12,
  },
  cancelButton: {
    backgroundColor: 'rgba(150, 150, 150, 0.15)',
  },
  confirmButton: {
    backgroundColor: '#FF3B30',
  },
  confirmText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
