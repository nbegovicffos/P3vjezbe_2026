import { Link, useRouter } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthService, RegistrationError, RegisterCredentials } from '@/services/authService';
import { useTheme } from '@/hooks/use-theme';
import { ThemeToggle } from '@/components/theme-toggle';

type RegisterField = keyof RegisterCredentials;

const fields: { key: RegisterField; label: string; placeholder: string }[] = [
  { key: 'ime', label: 'Ime', placeholder: 'Unesite ime' },
  { key: 'prezime', label: 'Prezime', placeholder: 'Unesite prezime' },
  { key: 'korisnickoIme', label: 'Korisničko ime', placeholder: 'Odaberite korisničko ime' },
  { key: 'lozinka', label: 'Lozinka', placeholder: 'Odaberite lozinku' },
];

export default function RegistrationScreen() {
  const theme = useTheme();
  const router = useRouter();
  const inputRefs = useRef<Partial<Record<RegisterField, ComponentRef<typeof TextInput> | null>>>({});
  const [values, setValues] = useState<RegisterCredentials>({
    ime: '',
    prezime: '',
    korisnickoIme: '',
    lozinka: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<RegisterField, string>>>({});
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

  const handleRegister = async () => {
    Keyboard.dismiss();
    setFieldErrors({});
    setMessage('');
    setIsLoading(true);

    try {
      await AuthService.register(values);
      setRegistered(true);
    } catch (error) {
      if (error instanceof RegistrationError) {
        const validFieldErrors = Object.fromEntries(
          Object.entries(error.fieldErrors).filter(([field]) =>
            fields.some(({ key }) => key === field)
          )
        ) as Partial<Record<RegisterField, string>>;
        setFieldErrors(validFieldErrors);
        if (Object.keys(validFieldErrors).length === 0) {
          setMessage(error.message);
        }
      } else {
        setMessage('Registracija nije uspjela. Pokušajte ponovno.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (registered) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.themeRow}><ThemeToggle compact /></View>
        <View style={styles.successContent}>
          <View style={[styles.brandMark, { backgroundColor: theme.primaryContainer }]}>
            <Text style={[styles.brandText, { color: theme.primaryStrong }]}>P3</Text>
          </View>
          <Text style={[styles.title, { color: theme.text }]}>Registracija uspješna</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Sada se možete prijaviti svojim korisničkim imenom i lozinkom.</Text>
          <TouchableOpacity style={[styles.button, { backgroundColor: theme.primary }]} onPress={() => router.replace('/login')}>
            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Idi na prijavu</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.themeRow}><ThemeToggle compact /></View>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={[
              styles.content,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}
          >
            <View style={[styles.brandMark, { backgroundColor: theme.primaryContainer }]}>
              <Text style={[styles.brandText, { color: theme.primaryStrong }]}>P3</Text>
            </View>
            <Text style={[styles.eyebrow, { color: theme.primaryStrong }]}>PROGRAMIRANJE 3</Text>
            <Text style={[styles.title, { color: theme.text }]}>Registracija</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Kreirajte korisnički račun</Text>

            {fields.map(({ key, label, placeholder }, index) => {
              const nextField = fields[index + 1]?.key;
              return (
                <View key={key} style={styles.inputContainer}>
                  <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
                  <TextInput
                    ref={(ref) => {
                      inputRefs.current[key] = ref;
                    }}
                    style={[
                      styles.input,
                      {
                        color: theme.text,
                        backgroundColor: theme.backgroundElement,
                        borderColor: fieldErrors[key] ? theme.danger : theme.border,
                      },
                      fieldErrors[key] ? styles.inputError : null,
                    ]}
                    value={values[key]}
                    onChangeText={(value) => {
                      setValues((current) => ({ ...current, [key]: value }));
                      setFieldErrors((current) => ({ ...current, [key]: undefined }));
                      setMessage('');
                    }}
                    placeholder={placeholder}
                    placeholderTextColor={theme.textSecondary}
                    autoCapitalize={key === 'korisnickoIme' || key === 'lozinka' ? 'none' : 'words'}
                    autoCorrect={false}
                    secureTextEntry={key === 'lozinka'}
                    textContentType={key === 'lozinka' ? 'newPassword' : 'none'}
                    returnKeyType={nextField ? 'next' : 'done'}
                    onSubmitEditing={() => {
                      if (nextField) inputRefs.current[nextField]?.focus();
                      else handleRegister();
                    }}
                  />
                  {fieldErrors[key] ? (
                    <Text style={styles.fieldError}>{fieldErrors[key]}</Text>
                  ) : null}
                </View>
              );
            })}

            {message ? <Text style={styles.errorMessage}>{message}</Text> : null}

            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.primary }, isLoading && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={isLoading}
              accessibilityRole="button"
            >
              {isLoading ? (
                <ActivityIndicator color={theme.onPrimary} />
              ) : (
                <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Registriraj se</Text>
              )}
            </TouchableOpacity>

            <View style={styles.loginLinkContainer}>
              <Text style={[styles.registrationPrompt, { color: theme.textSecondary }]}>Već imate račun?</Text>
              <Link href="/login" asChild>
                <TouchableOpacity>
                  <Text style={[styles.registrationLink, { color: theme.primaryStrong }]}>Prijavite se</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  themeRow: {
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    padding: 24,
    borderRadius: 22,
    borderWidth: 1,
  },
  successContent: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    padding: 24,
  },
  brandMark: {
    alignSelf: 'flex-start',
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    marginBottom: 18,
  },
  brandText: {
    fontSize: 17,
    fontWeight: '800',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
  },
  inputError: {
    borderColor: '#C53D4B',
  },
  fieldError: {
    color: '#C53D4B',
    fontSize: 13,
    marginTop: 5,
  },
  errorMessage: {
    color: '#C53D4B',
    fontSize: 14,
    marginBottom: 12,
  },
  button: {
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginLinkContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
    marginTop: 24,
  },
  registrationPrompt: {
    fontSize: 14,
  },
  registrationLink: {
    fontSize: 14,
    fontWeight: '600',
  },
});
