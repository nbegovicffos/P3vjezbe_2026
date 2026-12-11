import { KolegijDTO } from '@/models/kolegij';
import { kolegijFacade } from '@/services/kolegijFacade';
import { CalendarDatePicker } from '@/components/calendar-date-picker';
import { EnrollmentManager } from '@/components/enrollment-manager';
import { ThemeToggle } from '@/components/theme-toggle';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface KolegijFormProps {
  sifra?: number;
}

export function KolegijForm({ sifra }: KolegijFormProps) {
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();
  const router = useRouter();
  const [naziv, setNaziv] = useState('');
  const [brojECTS, setBrojECTS] = useState('');
  const [datumOd, setDatumOd] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(Boolean(sifra));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!sifra) return;
    let active = true;

    kolegijFacade.getKolegijBySifra(sifra)
      .then((kolegij) => {
        if (!active) return;
        if (!kolegij) {
          setMessage('Kolegij nije pronađen.');
          return;
        }
        setNaziv(kolegij.naziv);
        setBrojECTS(kolegij.brojECTS === undefined ? '' : String(kolegij.brojECTS));
        setDatumOd(kolegij.datumOd);
      })
      .catch(() => {
        if (active) setMessage('Greška pri učitavanju podataka kolegija.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sifra]);

  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: safeAreaInsets.top,
      paddingLeft: safeAreaInsets.left,
      paddingRight: safeAreaInsets.right,
      paddingBottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
    },
    ios: {
      paddingTop: safeAreaInsets.top,
      paddingLeft: safeAreaInsets.left,
      paddingRight: safeAreaInsets.right,
      paddingBottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
    },
    web: {
      paddingTop: Spacing.six,
      paddingBottom: Spacing.four,
    },
  });

  const isValidDate = (value: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  };

  const handleSave = async () => {
    Keyboard.dismiss();
    const trimmedNaziv = naziv.trim();
    const trimmedDatumOd = datumOd.trim();
    const ects = brojECTS.trim() ? Number(brojECTS) : undefined;

    if (!trimmedNaziv) {
      setMessage('Molimo unesite naziv kolegija.');
      return;
    }
    if (
      brojECTS.trim()
      && (ects === undefined || !Number.isInteger(ects) || ects < 1 || ects > 60)
    ) {
      setMessage('Broj ECTS bodova mora biti cijeli broj od 1 do 60.');
      return;
    }
    if (!isValidDate(trimmedDatumOd)) {
      setMessage('Datum početka unesite u formatu GGGG-MM-DD.');
      return;
    }

    const podaci: KolegijDTO = {
      naziv: trimmedNaziv,
      datumOd: trimmedDatumOd,
      ...(ects === undefined ? {} : { brojECTS: ects }),
    };

    setMessage('');
    setIsSaving(true);
    try {
      if (sifra) {
        const updated = await kolegijFacade.updateKolegij(sifra, podaci);
        if (!updated) {
          setMessage('Greška pri ažuriranju kolegija.');
          return;
        }
      } else {
        await kolegijFacade.addKolegij(podaci);
      }
      router.replace('/kolegij-list');
    } catch (error) {
      setMessage(
        error instanceof Error && error.message
          ? error.message
          : 'Došlo je do pogreške pri spremanju kolegija.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    options: { placeholder: string; keyboardType?: 'default' | 'numeric' } = {
      placeholder: '',
    }
  ) => (
    <View style={styles.inputGroup}>
      <ThemedText style={styles.label}>{label}</ThemedText>
      <TextInput
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.backgroundElement,
            borderColor: theme.backgroundSelected,
          },
        ]}
        placeholder={options.placeholder}
        placeholderTextColor={theme.textSecondary}
        value={value}
        onChangeText={onChangeText}
        keyboardType={options.keyboardType}
        autoCapitalize="none"
      />
    </View>
  );

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
      keyboardShouldPersistTaps="handled"
    >
      <ThemedView style={styles.container}>
        <View style={styles.themeRow}>
          <ThemeToggle compact />
        </View>
        <ThemedText type="subtitle" style={styles.title}>
          {sifra ? 'Uredi kolegij' : 'Dodaj novi kolegij'}
        </ThemedText>

        <ThemedView style={styles.formCard}>
          {isLoading ? (
            <ActivityIndicator size="large" color={theme.primaryStrong} />
          ) : (
            <>
              {renderInput('Naziv kolegija', naziv, setNaziv, {
                placeholder: 'Unesite naziv kolegija',
              })}
              {renderInput('Broj ECTS bodova (neobavezno)', brojECTS, setBrojECTS, {
                placeholder: 'Npr. 6',
                keyboardType: 'numeric',
              })}
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label}>Datum početka</ThemedText>
                <CalendarDatePicker value={datumOd} onChange={setDatumOd} />
              </View>

              {message ? <ThemedText style={styles.errorText}>{message}</ThemedText> : null}

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => router.replace('/kolegij-list')}
                  disabled={isSaving}
                >
                  <ThemedText style={styles.cancelText}>Natrag</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.button,
                    styles.saveButton,
                    { backgroundColor: theme.primary },
                    isSaving && styles.disabledButton,
                  ]}
                  onPress={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <ActivityIndicator color={theme.onPrimary} size="small" />
                  ) : (
                    <ThemedText style={[styles.saveText, { color: theme.onPrimary }]}>
                      {sifra ? 'Spremi promjene' : 'Dodaj kolegij'}
                    </ThemedText>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </ThemedView>
        {sifra ? <EnrollmentManager type="kolegij" sifra={sifra} /> : null}
        {Platform.OS === 'web' ? <WebBadge /> : null}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  container: {
    maxWidth: 480,
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    alignSelf: 'center',
    fontSize: 22,
    fontWeight: '700',
    marginVertical: Spacing.five,
  },
  themeRow: {
    alignItems: 'flex-end',
    marginTop: Spacing.two,
  },
  formCard: {
    padding: Spacing.four,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(150, 150, 150, 0.15)',
    gap: Spacing.four,
  },
  inputGroup: {
    gap: Spacing.one,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 16,
  },
  errorText: {
    color: '#FF3B30',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
    borderRadius: 12,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: 'rgba(150, 150, 150, 0.3)',
  },
  cancelText: {
    fontWeight: '600',
  },
  saveButton: {
  },
  saveText: {
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
});
