import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { EnrollmentManager } from '@/components/enrollment-manager';
import { ThemeToggle } from '@/components/theme-toggle';
import { useTheme } from '@/hooks/use-theme';
import { osobaFacade } from '@/services/osobaFacade';

export default function EditPersonScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();
  const router = useRouter();

  const params = useLocalSearchParams<{
    sifra?: string;
    ime?: string;
    prezime?: string;
    jmbag?: string;
  }>();

  const [sifra] = useState(params.sifra ? Number(params.sifra) : 0);
  const [ime, setIme] = useState('');
  const [prezime, setPrezime] = useState('');
  const [jmbag, setJmbag] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<'ime' | 'prezime' | 'jmbag' | null>(null);

  const imeInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const prezimeInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const jmbagInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      imeInputRef.current?.focus();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!sifra) return;
    let active = true;
    osobaFacade.getOsobaBySifra(sifra)
      .then((odgovor) => {
        if (!active) return;
        if (odgovor.data) {
          setIme(odgovor.data.ime);
          setPrezime(odgovor.data.prezime);
          setJmbag(odgovor.data.jmbag || '');
          setPhotoUri(odgovor.data.photoUri);
        } else {
          setMessage('Student nije pronađen');
        }
      })
      .catch(() => {
        if (active) setMessage('Greška pri učitavanju podataka studenta');
      });
    return () => {
      active = false;
    };
  }, [sifra]);

  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: Spacing.six,
      paddingBottom: Spacing.four,
    },
  });

  const formatIme = (str: string) => {
    const trimmed = str.trim();
    if (!trimmed) return '';
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  };

  const handleUpdatePerson = async () => {
    Keyboard.dismiss();

    if (!ime.trim()) {
      setMessage('Molimo unesite ime');
      imeInputRef.current?.focus();
      return;
    }

    if (Number(ime.trim())) {
      setMessage('Ime ne smije biti broj');
      imeInputRef.current?.focus();
      return;
    }

    if (!prezime.trim()) {
      setMessage('Molimo unesite prezime');
      prezimeInputRef.current?.focus();
      return;
    }

    if (Number(prezime.trim())) {
      setMessage('Prezime ne smije biti broj');
      prezimeInputRef.current?.focus();
      return;
    }

    if (!/^\d{10}$/.test(jmbag)) {
      setMessage('JMBAG mora sadržavati točno 10 znamenki.');
      jmbagInputRef.current?.focus();
      return;
    }

    setIsLoading(true);
    setMessage('');
    try {
      const odgovor = await osobaFacade.updateOsoba({
        sifra,
        ime: formatIme(ime),
        prezime: formatIme(prezime),
        jmbag,
      });
      if (odgovor.success) {
        router.replace('/osoba-list');
      } else {
        setMessage('Student nije ažuriran.');
      }
    } catch (error) {
      setMessage(
        error instanceof Error && error.message
          ? error.message
          : 'Greška pri ažuriranju studenta.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentInset={insets}
      contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
      keyboardShouldPersistTaps="handled"
    >
      <ThemedView style={styles.container}>
        {/* Zaglavlje s ikonom */}
        <ThemedView style={styles.headerContainer}>
          <View style={styles.themeRow}>
            <ThemeToggle compact />
          </View>
          <ThemedText type="subtitle" style={styles.titleText}>
            Uredi studenta
          </ThemedText>
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.photoImage}
              accessibilityLabel={`Fotografija studenta ${ime} ${prezime}`}
            />
          ) : null}
        </ThemedView>

        {/* Obrazac */}
        <ThemedView style={styles.formCard}>
          {/* Ime i Prezime u istom redu */}
          <View style={styles.rowGroup}>
            {/* Unos za Ime */}
            <View style={styles.inputGroupFlex}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>Ime</ThemedText>
              <View
                style={[
                  styles.inputWrapper,
                  focusedInput === 'ime' && styles.inputWrapperFocused,
                ]}
              >
                <ThemedText style={styles.inputFieldIcon}>🏷️</ThemedText>
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Ime"
                  ref={imeInputRef}
                  placeholderTextColor={theme.textSecondary}
                  value={ime}
                  onChangeText={setIme}
                  onFocus={() => setFocusedInput('ime')}
                  onBlur={() => setFocusedInput(null)}
                  returnKeyType="next"
                  onSubmitEditing={() => prezimeInputRef.current?.focus()}
                />
              </View>
            </View>

            {/* Unos za Prezime */}
            <View style={styles.inputGroupFlex}>
              <ThemedText style={[styles.label, { color: theme.textSecondary }]}>Prezime</ThemedText>
              <View
                style={[
                  styles.inputWrapper,
                  focusedInput === 'prezime' && styles.inputWrapperFocused,
                ]}
              >
                <ThemedText style={styles.inputFieldIcon}>🏷️</ThemedText>
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Prezime"
                  placeholderTextColor={theme.textSecondary}
                  value={prezime}
                  ref={prezimeInputRef}
                  onChangeText={setPrezime}
                  onFocus={() => setFocusedInput('prezime')}
                  onBlur={() => setFocusedInput(null)}
                  returnKeyType="next"
                  onSubmitEditing={() => jmbagInputRef.current?.focus()}
                />
              </View>
            </View>
          </View>

          {/* Unos za JMBAG */}
          <View style={styles.inputGroup}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>JMBAG</ThemedText>
            <View
              style={[
                styles.inputWrapper,
                focusedInput === 'jmbag' && styles.inputWrapperFocused,
              ]}
            >
              <Ionicons
                name="card-outline"
                size={16}
                color={theme.textSecondary}
                style={styles.inputFieldIcon}
              />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Deseteroznamenkasti JMBAG"
                placeholderTextColor={theme.textSecondary}
                value={jmbag}
                ref={jmbagInputRef}
                onChangeText={(value) => setJmbag(value.replace(/\D/g, '').slice(0, 10))}
                onFocus={() => setFocusedInput('jmbag')}
                onBlur={() => setFocusedInput(null)}
                keyboardType="number-pad"
                maxLength={10}
                returnKeyType="done"
                onSubmitEditing={() => void handleUpdatePerson()}
              />
            </View>
          </View>

          {/* Poruka o pogrešci / informaciji */}
          {message ? (
            <View style={styles.messageContainer}>
              <ThemedText style={styles.messageIcon}>⚠️</ThemedText>
              <ThemedText style={styles.messageText}>{message}</ThemedText>
            </View>
          ) : null}

          {/* Akcijski gumbi */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.replace('/osoba-list')}
              activeOpacity={0.7}
            >
              <ThemedText style={[styles.backButtonText, { color: theme.textSecondary }]}>Natrag</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.addButton,
                { backgroundColor: theme.primary },
                isLoading && styles.addButtonDisabled,
              ]}
              onPress={handleUpdatePerson}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <ActivityIndicator color={theme.onPrimary} size="small" />
              ) : (
                <ThemedText style={[styles.buttonText, { color: theme.onPrimary }]}>Spremi promjene</ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </ThemedView>

        {sifra > 0 ? <EnrollmentManager type="student" sifra={sifra} /> : null}
        {Platform.OS === 'web' && <WebBadge />}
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
  headerContainer: {
    alignItems: 'center',
    marginTop: Spacing.five,
    marginBottom: Spacing.four,
  },
  themeRow: {
    alignSelf: 'stretch',
    alignItems: 'flex-end',
    marginBottom: Spacing.three,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '700',
  },
  photoImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginTop: Spacing.three,
  },
  formCard: {
    padding: Spacing.four,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(150, 150, 150, 0.15)',
    gap: Spacing.four,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
  },
  rowGroup: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  inputGroupFlex: {
    flex: 1,
    gap: Spacing.one,
  },
  inputGroup: {
    gap: Spacing.one,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(150, 150, 150, 0.2)',
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Platform.OS === 'ios' ? Spacing.three : Spacing.one,
    backgroundColor: 'rgba(150, 150, 150, 0.03)',
  },
  inputWrapperFocused: {
    borderColor: '#A1E2DA',
    backgroundColor: 'transparent',
  },
  inputFieldIcon: {
    fontSize: 16,
    marginRight: Spacing.two,
  },
  input: {
    fontSize: 16,
    flex: 1,
    ...Platform.select({
      web: {
        outlineStyle: 'none' as any,
      },
    }),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.two,
    gap: Spacing.three,
  },
  backButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: 'rgba(150, 150, 150, 0.3)',
    paddingVertical: Spacing.three,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  addButton: {
    flex: 1.2,
    paddingVertical: Spacing.three,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#126B66',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  addButtonDisabled: {
    backgroundColor: '#A0A0A0',
    shadowOpacity: 0,
    elevation: 0,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    gap: Spacing.two,
  },
  messageIcon: {
    fontSize: 16,
  },
  messageText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
});