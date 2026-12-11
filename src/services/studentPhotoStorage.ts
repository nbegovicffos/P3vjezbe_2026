import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const STORAGE_KEY = 'p3-student-photos-v1';

export interface StudentPhotoInput {
  uri: string;
  base64?: string | null;
  mimeType?: string;
}

async function readPhotoMap(): Promise<Record<string, string>> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) return {};

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error('Spremište fotografija studenata nije ispravno.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Spremište fotografija studenata nije ispravno.');
  }

  const photos: Record<string, string> = {};
  for (const [sifra, uri] of Object.entries(parsed)) {
    if (typeof uri !== 'string') {
      throw new Error('Spremište fotografija studenata nije ispravno.');
    }
    photos[sifra] = uri;
  }
  return photos;
}

export async function getStudentPhotoUris(
  sifre: number[]
): Promise<Record<string, string>> {
  const storedPhotos = await readPhotoMap();
  return Object.fromEntries(
    sifre.flatMap((sifra) => {
      const uri = storedPhotos[String(sifra)];
      return uri ? [[String(sifra), uri]] : [];
    })
  );
}

export async function saveStudentPhoto(
  sifra: number,
  photo: StudentPhotoInput
): Promise<string> {
  if (!Number.isSafeInteger(sifra) || sifra <= 0) {
    throw new Error('Nije moguće povezati fotografiju sa studentom.');
  }

  const photos = await readPhotoMap();
  let photoUri: string;

  if (Platform.OS === 'web') {
    if (!photo.base64) {
      throw new Error('Odabranu fotografiju nije moguće spremiti u pregledniku.');
    }
    photoUri = `data:image/jpeg;base64,${photo.base64}`;
  } else {
    const { Directory, File, Paths } = await import('expo-file-system');
    const directory = new Directory(Paths.document, 'student-photos');
    if (!directory.exists) {
      directory.create({ idempotent: true, intermediates: true });
    }

    const extension = photo.mimeType?.split('/')[1]?.replace('jpeg', 'jpg')
      .replace(/[^a-z0-9]/gi, '') || 'jpg';
    const destination = new File(directory, `student-${sifra}.${extension}`);
    if (destination.exists) destination.delete();
    await new File(photo.uri).copy(destination);
    photoUri = destination.uri;
  }

  photos[String(sifra)] = photoUri;
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
  return photoUri;
}
