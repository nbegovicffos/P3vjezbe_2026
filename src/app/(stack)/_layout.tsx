import { Stack } from 'expo-router';

export default function StackLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'Natrag',
      }}
    >
      <Stack.Screen name="osoba-add" options={{ title: 'Dodaj osobu' }} />
      <Stack.Screen name="osoba-edit" options={{ title: 'Uredi osobu' }} />
      <Stack.Screen name="kolegij-add" options={{ title: 'Dodaj kolegij' }} />
      <Stack.Screen name="kolegij-edit" options={{ title: 'Uredi kolegij' }} />
    </Stack>
  );
}