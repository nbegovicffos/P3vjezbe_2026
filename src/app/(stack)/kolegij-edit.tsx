import { KolegijForm } from '@/components/kolegij-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useLocalSearchParams } from 'expo-router';

export default function EditKolegijScreen() {
  const { sifra } = useLocalSearchParams<{ sifra: string }>();
  const parsedSifra = Number(sifra);

  if (!Number.isInteger(parsedSifra) || parsedSifra <= 0) {
    return (
      <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ThemedText>Šifra kolegija nije valjana.</ThemedText>
      </ThemedView>
    );
  }

  return <KolegijForm sifra={parsedSifra} />;
}
