import { useRouter } from 'expo-router';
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
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ThemeToggle } from '@/components/theme-toggle';
import { osobaFacade } from '@/services/osobaFacade';
import { saveStudentPhoto } from '@/services/studentPhotoStorage';

export default function TabThreeScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();
  const router = useRouter();

  const [ime, setIme] = useState('');
  const [prezime, setPrezime] = useState('');
  const [jmbag, setJmbag] = useState('');
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [studentCreated, setStudentCreated] = useState(false);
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

  const handleSelectPhoto = async (source: 'camera' | 'gallery') => {
    setMessage('');
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setMessage('Dopustite pristup kameri kako biste snimili fotografiju.');
          return;
        }
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.75,
        base64: Platform.OS === 'web',
      };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);

      if (!result.canceled) setPhoto(result.assets[0]);
    } catch {
      setMessage(
        source === 'camera'
          ? 'Kameru nije moguće otvoriti. Pokušajte ponovno.'
          : 'Galeriju nije moguće otvoriti. Pokušajte ponovno.'
      );
    }
  };

  const handleAddPerson = async () => {
    if (studentCreated) {
      router.replace('/osoba-list');
      return;
    }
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
      const response = await osobaFacade.addOsoba({
        sifra: 0,
        ime: formatIme(ime),
        prezime: formatIme(prezime),
        jmbag,
      });
      if (photo) {
        try {
          await saveStudentPhoto(response.data.sifra, photo);
        } catch {
          setStudentCreated(true);
          setMessage(
            'Student je dodan, ali fotografija nije spremljena. Nastavite na popis bez ponovnog slanja obrasca.'
          );
          return;
        }
      }
      router.replace('/osoba-list');
    } catch (error) {
      setMessage(
        error instanceof Error && error.message
          ? error.message
          : 'Došlo je do pogreške prilikom dodavanja studenta.'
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
            Dodaj novog studenta
          </ThemedText>
        </ThemedView>

        {/* Obrazac */}
        <ThemedView style={styles.formCard}>
          <View style={styles.photoSection}>
            <ThemedText style={[styles.label, { color: theme.textSecondary }]}>
              Fotografija studenta (neobavezno)
            </ThemedText>
            <View
              style={[
                styles.photoPreview,
                { backgroundColor: theme.primaryContainer, borderColor: theme.border },
              ]}
            >
              {photo ? (
                <Image source={{ uri: photo.uri }} style={styles.photoImage} />
              ) : (
                <Ionicons name="person-outline" size={40} color={theme.primaryStrong} />
              )}
            </View>
            <View style={styles.photoActions}>
              <TouchableOpacity
                style={[styles.photoButton, { borderColor: theme.border }]}
                onPress={() => handleSelectPhoto('camera')}
                disabled={isLoading || studentCreated}
                accessibilityRole="button"
                accessibilityLabel="Snimite fotografiju studenta"
              >
                <Ionicons name="camera-outline" size={18} color={theme.primaryStrong} />
                <ThemedText style={[styles.photoButtonText, { color: theme.text }]}>
                  Snimi fotografiju
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.photoButton, { borderColor: theme.border }]}
                onPress={() => handleSelectPhoto('gallery')}
                disabled={isLoading || studentCreated}
                accessibilityRole="button"
                accessibilityLabel="Odaberite fotografiju iz galerije"
              >
                <Ionicons name="images-outline" size={18} color={theme.primaryStrong} />
                <ThemedText style={[styles.photoButtonText, { color: theme.text }]}>
                  Odaberi iz galerije
                </ThemedText>
              </TouchableOpacity>
            </View>
            {photo ? (
              <TouchableOpacity
                onPress={() => setPhoto(null)}
                disabled={isLoading || studentCreated}
                accessibilityRole="button"
                accessibilityLabel="Ukloni odabranu fotografiju"
              >
                <ThemedText style={[styles.removePhotoText, { color: theme.primaryStrong }]}>
                  Ukloni fotografiju
                </ThemedText>
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Ime i Prezime jedno pored drugog */}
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
                onSubmitEditing={() => void handleAddPerson()}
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
              onPress={handleAddPerson}
              disabled={isLoading}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              {isLoading ? (
                <ActivityIndicator color={theme.onPrimary} size="small" />
              ) : (
                <ThemedText style={[styles.buttonText, { color: theme.onPrimary }]}>
                  {studentCreated ? 'Otvori popis' : 'Dodaj studenta'}
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </ThemedView>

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
  headerIcon: {
    fontSize: 28,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '700',
  },
  subtitleText: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
    textAlign: 'center',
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
  photoSection: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  photoPreview: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoActions: {
    width: '100%',
    flexDirection: 'column',
    gap: Spacing.two,
  },
  photoButton: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    borderWidth: 1,
    borderRadius: 12,
  },
  photoButtonText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  removePhotoText: {
    fontSize: 13,
    fontWeight: '600',
    padding: Spacing.one,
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