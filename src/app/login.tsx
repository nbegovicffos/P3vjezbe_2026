import { useAuth } from '@/context/authContext';
import { useTheme } from '@/hooks/use-theme';
import { ThemeToggle } from '@/components/theme-toggle';
import { AuthService } from '@/services/authService';
import { Link, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  useEffect(() => {
    let active = true;
    AuthService.isAuthenticated()
      .then((auth) => {
        if (auth && active) router.replace('/(tabs)');
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Greška', 'Molimo unesite korisničko ime i lozinku');
      return;
    }

    setLoading(true);
    try {
      await login(username, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Greška', error.message || 'Pogrešno korisničko ime ili lozinka');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.themeRow}>
        <ThemeToggle compact />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={[styles.brandMark, { backgroundColor: theme.primaryContainer }]}>
            <Text style={[styles.brandText, { color: theme.primaryStrong }]}>P3</Text>
          </View>
          <Text style={[styles.eyebrow, { color: theme.primaryStrong }]}>PROGRAMIRANJE 3</Text>
          <Text style={[styles.title, { color: theme.text }]}>Dobrodošli.</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Prijavite se i nastavite upravljati svojim kolegijima.
          </Text>

          <View
            style={[
              styles.formCard,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            ]}
          >
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: theme.text }]}>Korisničko ime</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                  },
                ]}
                value={username}
                onChangeText={setUsername}
                placeholder="Korisničko ime"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.label, { color: theme.text }]}>Lozinka</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                  },
                ]}
                value={password}
                onChangeText={setPassword}
                placeholder="Unesite lozinku"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.primary }, loading && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={[styles.buttonText, { color: theme.onPrimary }]}>
                {loading ? 'Prijava...' : 'Prijavi se'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.registrationLinkContainer}>
            <Text style={[styles.registrationPrompt, { color: theme.textSecondary }]}>Nemate korisnički račun?</Text>
            <Link href="/registracija" asChild>
              <TouchableOpacity disabled={loading}>
                <Text style={[styles.registrationLink, { color: theme.primaryStrong }]}>Registrirajte se</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 28,
  },
  formCard: {
    padding: 20,
    borderWidth: 1,
    borderRadius: 22,
    shadowColor: '#173F3B',
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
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
  button: {
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: '#123B3E',
    fontSize: 16,
    fontWeight: 'bold',
  },
  registrationLinkContainer: {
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