import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { Kolegij } from '@/models/kolegij';
import { Osoba } from '@/models/osoba';
import { kolegijFacade } from '@/services/kolegijFacade';
import { osobaFacade } from '@/services/osobaFacade';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '@/hooks/use-theme';

type AssociationType = 'student' | 'kolegij';

interface AssociationManagerProps {
  type: AssociationType;
  sifra: number;
}

interface AssociationItem {
  sifra: number;
  naziv: string;
  detalj?: string;
}

const toStudentItem = (student: Osoba): AssociationItem => ({
  sifra: student.sifra,
  naziv: `${student.ime} ${student.prezime}`,
  detalj: student.jmbag,
});

const toCourseItem = (kolegij: Kolegij): AssociationItem => ({
  sifra: kolegij.sifra,
  naziv: kolegij.naziv,
  detalj: kolegij.brojECTS === undefined ? undefined : `${kolegij.brojECTS} ECTS`,
});

export function EnrollmentManager({ type, sifra }: AssociationManagerProps) {
  const theme = useTheme();
  const [enrolled, setEnrolled] = useState<AssociationItem[]>([]);
  const [available, setAvailable] = useState<AssociationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPickerLoading, setIsPickerLoading] = useState(false);
  const [isSavingId, setIsSavingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [pickerError, setPickerError] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [search, setSearch] = useState('');

  const loadEnrolled = useCallback(async () => {
    setError('');
    try {
      if (type === 'student') {
        const courses = await osobaFacade.getKolegiji(sifra);
        setEnrolled(courses.map(toCourseItem));
      } else {
        const students = await kolegijFacade.getStudenti(sifra);
        setEnrolled(students.map(toStudentItem));
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error && loadError.message
          ? loadError.message
          : 'Greška pri učitavanju upisa.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [sifra, type]);

  useEffect(() => {
    void Promise.resolve().then(loadEnrolled);
  }, [loadEnrolled]);

  const openPicker = async () => {
    setPickerVisible(true);
    setIsPickerLoading(true);
    setPickerError('');
    setSearch('');
    try {
      const items = type === 'student'
        ? (await kolegijFacade.getKolegiji()).map(toCourseItem)
        : (await osobaFacade.getOsobe()).data.map(toStudentItem);
      setAvailable(items);
    } catch (loadError) {
      setPickerError(
        loadError instanceof Error && loadError.message
          ? loadError.message
          : 'Greška pri dohvaćanju dostupnih zapisa.'
      );
    } finally {
      setIsPickerLoading(false);
    }
  };

  const addItem = async (item: AssociationItem) => {
    setIsSavingId(item.sifra);
    setPickerError('');
    try {
      if (type === 'student') {
        await osobaFacade.upisiNaKolegij(sifra, item.sifra);
      } else {
        await kolegijFacade.dodajStudenta(sifra, item.sifra);
      }
      setPickerVisible(false);
      await loadEnrolled();
    } catch (saveError) {
      setPickerError(
        saveError instanceof Error && saveError.message
          ? saveError.message
          : 'Greška pri dodavanju upisa.'
      );
    } finally {
      setIsSavingId(null);
    }
  };

  const removeItem = async (item: AssociationItem) => {
    setIsSavingId(item.sifra);
    setError('');
    try {
      if (type === 'student') {
        await osobaFacade.ispisiSaKolegija(sifra, item.sifra);
      } else {
        await kolegijFacade.obrisiStudenta(sifra, item.sifra);
      }
      await loadEnrolled();
    } catch (removeError) {
      setError(
        removeError instanceof Error && removeError.message
          ? removeError.message
          : 'Greška pri uklanjanju upisa.'
      );
    } finally {
      setIsSavingId(null);
    }
  };

  const enrolledIds = useMemo(() => new Set(enrolled.map((item) => item.sifra)), [enrolled]);
  const filteredAvailable = available.filter(
    (item) =>
      !enrolledIds.has(item.sifra)
      && item.naziv.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
  );
  const subject = type === 'student' ? 'kolegija' : 'studenata';
  const actionLabel = type === 'student' ? 'Dodaj kolegij' : 'Dodaj studenta';

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="subtitle" style={styles.heading}>
          {type === 'student' ? 'Upisani kolegiji' : 'Studenti na kolegiju'}
        </ThemedText>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.primary }]}
          onPress={() => void openPicker()}
        >
          <ThemedText style={[styles.addButtonText, { color: theme.onPrimary }]}>＋ {actionLabel}</ThemedText>
        </TouchableOpacity>
      </View>

      {error ? (
        <TouchableOpacity onPress={() => void loadEnrolled()}>
          <ThemedText style={styles.errorText}>{error} Pokušajte ponovno.</ThemedText>
        </TouchableOpacity>
      ) : null}

      {isLoading ? (
        <ActivityIndicator size="small" color={theme.primaryStrong} />
      ) : enrolled.length === 0 ? (
        <ThemedText style={styles.emptyText}>Nema upisanih {subject}.</ThemedText>
      ) : (
        enrolled.map((item) => (
          <View key={item.sifra} style={styles.enrolledRow}>
            <View style={styles.itemInfo}>
              <ThemedText style={styles.itemName}>{item.naziv}</ThemedText>
              {item.detalj ? <ThemedText style={styles.itemDetail}>{item.detalj}</ThemedText> : null}
            </View>
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => void removeItem(item)}
              disabled={isSavingId === item.sifra}
            >
              {isSavingId === item.sifra ? (
                <ActivityIndicator size="small" color="#C62828" />
              ) : (
                <ThemedText style={styles.removeButtonText}>Ukloni</ThemedText>
              )}
            </TouchableOpacity>
          </View>
        ))
      )}

      <Modal
        transparent
        visible={pickerVisible}
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <ThemedView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText type="subtitle" style={styles.modalTitle}>
                {actionLabel}
              </ThemedText>
              <TouchableOpacity
                onPress={() => setPickerVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Zatvori"
              >
                <ThemedText style={styles.closeText}>✕</ThemedText>
              </TouchableOpacity>
            </View>
            <TextInput
              style={[
                styles.searchInput,
                {
                  color: theme.text,
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                },
              ]}
              value={search}
              onChangeText={setSearch}
              placeholder={type === 'student' ? 'Pretraži kolegije' : 'Pretraži studente'}
              placeholderTextColor={theme.textSecondary}
            />
            {pickerError ? <ThemedText style={styles.errorText}>{pickerError}</ThemedText> : null}
            {isPickerLoading ? (
              <ActivityIndicator size="large" color={theme.primaryStrong} />
            ) : (
              <FlatList
                data={filteredAvailable}
                keyExtractor={(item) => String(item.sifra)}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.availableRow}
                    onPress={() => void addItem(item)}
                    disabled={isSavingId === item.sifra}
                  >
                    <View style={styles.itemInfo}>
                      <ThemedText style={styles.itemName}>{item.naziv}</ThemedText>
                      {item.detalj ? (
                        <ThemedText style={styles.itemDetail}>{item.detalj}</ThemedText>
                      ) : null}
                    </View>
                    {isSavingId === item.sifra ? (
                      <ActivityIndicator size="small" color={theme.primaryStrong} />
                    ) : (
                      <ThemedText style={[styles.selectText, { color: theme.primaryStrong }]}>Dodaj</ThemedText>
                    )}
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <ThemedText style={styles.emptyText}>
                    {pickerError ? '' : 'Nema dostupnih rezultata.'}
                  </ThemedText>
                }
              />
            )}
          </ThemedView>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: MaxContentWidth,
    marginTop: Spacing.four,
    marginBottom: Spacing.four,
    padding: Spacing.four,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(150, 150, 150, 0.15)',
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
  },
  addButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 10,
  },
  addButtonText: {
    fontWeight: '600',
  },
  enrolledRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(150, 150, 150, 0.25)',
  },
  itemInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  itemName: {
    fontWeight: '600',
  },
  itemDetail: {
    fontSize: 12,
    opacity: 0.6,
  },
  removeButton: {
    minWidth: 64,
    alignItems: 'center',
    padding: Spacing.two,
  },
  removeButtonText: {
    color: '#C62828',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
    paddingVertical: Spacing.three,
  },
  errorText: {
    color: '#C62828',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  modalContent: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '80%',
    padding: Spacing.four,
    borderRadius: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeText: {
    fontSize: 20,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    marginBottom: Spacing.two,
  },
  availableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 54,
    paddingVertical: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(150, 150, 150, 0.25)',
  },
  selectText: {
    fontWeight: '700',
  },
});
