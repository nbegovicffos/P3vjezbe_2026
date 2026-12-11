import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { AnimatedFAB } from '@/components/animatedFAB';
import { ThemeToggle } from '@/components/theme-toggle';
import osobeJson from '@/data/osobe.json';
import { Osoba } from '@/models/osoba';
import { osobaFacade } from '@/services/osobaFacade';

export default function TabTwoScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();
  const router = useRouter();

  const [osobe, setOsobe] = useState<Osoba[]>([]);
  const [izvor, setIzvor] = useState<string>('');
  const [search, setSearch] = useState('');
  const [screenFocused, setScreenFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [selectedOsobaForDelete, setSelectedOsobaForDelete] = useState<Osoba | null>(null);
  const nextPage = useRef(0);
  const requestVersion = useRef(0);
  const loadingMoreRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      setScreenFocused(true);
      return () => setScreenFocused(false);
    }, [])
  );

  const loadPage = useCallback(async (page: number, query: string, refresh = false) => {
    if (page > 0 && loadingMoreRef.current) return;
    if (page === 0) {
      requestVersion.current += 1;
      setIsLoading(!refresh);
      setLoadingMore(false);
      loadingMoreRef.current = false;
      setHasMore(true);
      if (!refresh) setOsobe([]);
    } else {
      loadingMoreRef.current = true;
      setLoadingMore(true);
    }

    const requestId = requestVersion.current;
    if (refresh) setRefreshing(true);
    setListError(null);
    try {
      const result = await osobaFacade.getOsobePage(page, 30, query, refresh);
      if (requestId !== requestVersion.current) return;
      setOsobe((previous) => {
        if (page === 0) return result.data;
        const existingIds = new Set(previous.map((osoba) => osoba.sifra));
        return [...previous, ...result.data.filter((osoba) => !existingIds.has(osoba.sifra))];
      });
      setIzvor('api');
      setHasMore(!result.last);
      nextPage.current = page + 1;
    } catch {
      if (requestId === requestVersion.current) {
        setListError('Greška pri dohvaćanju osoba. Pokušajte ponovno.');
      }
    } finally {
      loadingMoreRef.current = false;
      if (requestId === requestVersion.current) {
        setIsLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!screenFocused) return;
    const timeout = setTimeout(() => {
      void loadPage(0, search);
    }, search ? 300 : 0);
    return () => clearTimeout(timeout);
  }, [screenFocused, search, loadPage]);

  const handleRestoreFromJSONWeb = async () => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.localStorage.setItem('osobe', JSON.stringify(osobeJson));
        await loadPage(0, search, true);
      }
    } catch {
      setListError('Greška pri spremanju podataka.');
    }
  };

  const handleRestoreFromJSONMemorija = async () => {
    try {
      await osobaFacade.reloadDataFromJSON();
      await loadPage(0, search, true);
    } catch {
      setListError('Greška pri učitavanju podataka.');
    }
  };

  const onRefresh = useCallback(async () => {
    await loadPage(0, search, true);
  }, [loadPage, search]);

  const loadMore = useCallback(() => {
    if (hasMore && !isLoading && !loadingMoreRef.current) {
      void loadPage(nextPage.current, search);
    }
  }, [hasMore, isLoading, loadPage, search]);

  const executeDelete = async (sifra: number) => {
    try {
      const odgovor = await osobaFacade.deleteOsoba(sifra);
      if (odgovor) {
        await loadPage(0, search, true);
      }
    } catch {
      setListError('Greška pri brisanju osobe. Pokušajte ponovno.');
    } finally {
      setSelectedOsobaForDelete(null);
    }
  };

  const contentPlatformStyle = Platform.select({
    android: {
      paddingBottom: insets.bottom + 80,
    },
    web: {
      paddingBottom: Spacing.six,
    },
    ios: {
      paddingBottom: insets.bottom + 80,
    },
  });

  return (
    <View style={[styles.mainContainer, { backgroundColor: theme.background }]}>
      <ThemedView
        style={[
          styles.container,
          styles.listHeader,
          Platform.OS === 'ios' ? { paddingTop: insets.top } : null,
        ]}
      >
        <View style={styles.titleContainer}>
          <ThemedText type="subtitle" style={styles.headerTitle}>
            Popis osoba
          </ThemedText>

          <View style={styles.headerRightActions}>
            <ThemeToggle compact />
            {izvor ? (
              <View style={styles.badgeContainer}>
                <ThemedText style={[styles.badgeText, { color: theme.primaryStrong }]}>Izvor: {izvor}</ThemedText>
              </View>
            ) : null}

            {osobe.length === 0 && !isLoading && (
              <TouchableOpacity
                style={styles.restoreButton}
                activeOpacity={0.8}
                onPress={Platform.OS === 'web' ? handleRestoreFromJSONWeb : handleRestoreFromJSONMemorija}
              >
                <ThemedText style={styles.restoreButtonText}>Učitaj iz JSON</ThemedText>
              </TouchableOpacity>
            )}

            {Platform.OS === 'web' && (
              <TouchableOpacity
                style={styles.restoreButton}
                activeOpacity={0.8}
                onPress={onRefresh}
              >
                <ThemedText style={styles.restoreButtonText}>Osvježi podatke</ThemedText>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Pretraži ime ili prezime"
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
        {listError ? <ThemedText style={styles.errorText}>{listError}</ThemedText> : null}
      </ThemedView>

      <FlatList
        data={osobe}
        keyExtractor={(osoba) => String(osoba.sifra)}
        renderItem={({ item: osoba }) => {
          const inicijali = `${osoba.ime?.[0] || ''}${osoba.prezime?.[0] || ''}`.toUpperCase();

          return (
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.cardWrapper}
              onPress={() => {
                router.push({
                  pathname: '/(stack)/osoba-edit',
                  params: { sifra: osoba.sifra },
                });
              }}
            >
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor:
                      theme.backgroundElement || 'rgba(150, 150, 150, 0.05)',
                  },
                ]}
              >
                <View style={styles.avatar}>
                  {osoba.photoUri ? (
                    <Image
                      source={{ uri: osoba.photoUri }}
                      style={styles.avatarImage}
                      accessibilityLabel={`Fotografija studenta ${osoba.ime} ${osoba.prezime}`}
                    />
                  ) : (
                    <ThemedText style={styles.avatarText}>{inicijali}</ThemedText>
                  )}
                </View>

                <View style={styles.cardInfo}>
                  <ThemedText style={[styles.nameText, { color: theme.text }]} numberOfLines={2}>
                    {osoba.ime} {osoba.prezime}
                  </ThemedText>
                  <ThemedText style={styles.subText}>Šifra: #{osoba.sifra}</ThemedText>
                </View>

                <TouchableOpacity
                  style={styles.deleteButton}
                  activeOpacity={0.6}
                  onPress={(event) => {
                    event.stopPropagation();
                    setSelectedOsobaForDelete(osoba);
                  }}
                >
                  <ThemedText style={styles.deleteIconText}>✕</ThemedText>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.primaryStrong} />
            ) : (
              <ThemedText style={styles.emptyText}>Nema pronađenih osoba.</ThemedText>
            )}
          </View>
        }
        ListFooterComponent={
          <View style={styles.listFooter}>
            {loadingMore ? <ActivityIndicator size="small" color={theme.primaryStrong} /> : null}
            {Platform.OS === 'web' ? <WebBadge /> : null}
          </View>
        }
      />

      {/* Floating Action Button */}
      <AnimatedFAB 
        href="/osoba-add" 
        text="Dodaj osobu" 
        icon="➕" 
      />


      <Modal
        transparent
        visible={!!selectedOsobaForDelete}
        animationType="fade"
        onRequestClose={() => setSelectedOsobaForDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: theme.backgroundElement || '#ffffff' },
            ]}
          >
            <View style={styles.modalIconContainer}>
              <ThemedText style={styles.modalIcon}>⚠️</ThemedText>
            </View>

            <ThemedText style={styles.modalTitle}>Potvrda brisanja</ThemedText>
            
            <ThemedText style={styles.modalMessage}>
              Jeste li sigurni da želite obrisati osobu{' '}
              <ThemedText style={{ fontWeight: 'bold' }}>
                {selectedOsobaForDelete?.ime} {selectedOsobaForDelete?.prezime}
              </ThemedText>
              ? Ova radnja se ne može poništiti.
            </ThemedText>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                activeOpacity={0.7}
                onPress={() => setSelectedOsobaForDelete(null)}
              >
                <ThemedText style={styles.cancelButtonText}>Odustani</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                activeOpacity={0.8}
                onPress={() => {
                  if (selectedOsobaForDelete) {
                    executeDelete(selectedOsobaForDelete.sifra);
                  }
                }}
              >
                <ThemedText style={styles.confirmButtonText}>Obriši</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    position: 'relative',
  },
  scrollView: {
    alignSelf: 'center',
    flex: 1,
    maxWidth: MaxContentWidth,
    width: '100%',
  },
  contentContainer: {
    flexGrow: 1,
    alignItems: 'stretch',
    width: '100%',
  },
  container: {
    maxWidth: MaxContentWidth,
    width: '100%',
    paddingHorizontal: Spacing.four,
  },
  listHeader: {
    alignSelf: 'center',
    paddingTop: Spacing.four,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.five,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  badgeContainer: {
    backgroundColor: 'rgba(134, 206, 209, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#126B66',
  },
  restoreButton: {
    backgroundColor: '#27785D',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  restoreButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardWrapper: {
    alignSelf: 'stretch',
    width: '100%',
    marginBottom: Spacing.three,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  searchInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(150, 150, 150, 0.3)',
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    marginBottom: Spacing.three,
  },
  errorText: {
    color: '#FF3B30',
    marginBottom: Spacing.three,
  },
  listFooter: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.four,
    borderRadius: 16,
    borderWidth: Platform.OS === 'ios' ? 0 : 1,
    borderColor: 'rgba(150, 150, 150, 0.12)',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(134, 206, 209, 0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.three,
  },
  avatarText: {
    color: '#126B66',
    fontWeight: '700',
    fontSize: 16,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
  },
  cardInfo: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    justifyContent: 'center',
  },
  nameText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
    flexShrink: 1,
    minWidth: 0,
  },
  subText: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 2,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.two,
  },
  deleteIconText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyContainer: {
    paddingVertical: Spacing.six,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    opacity: 0.5,
  },
  fab: {
    position: 'absolute',
    right: 20,
    backgroundColor: '#A1E2DA',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#126B66',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 100,
  },
  fabIcon: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '300',
    marginTop: -2,
  },
  /* Modal stilovi */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: Spacing.five,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  modalIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 149, 0, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  modalIcon: {
    fontSize: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: Spacing.two,
  },
  modalMessage: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 20,
    marginBottom: Spacing.five,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.three,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: 'rgba(150, 150, 150, 0.15)',
  },
  cancelButtonText: {
    fontWeight: '600',
    fontSize: 14,
  },
  confirmButton: {
    backgroundColor: '#FF3B30',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});