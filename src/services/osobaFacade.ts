import { IZVOR } from '@/constants';
import { Osoba } from '../models/osoba';
import { ApiOsobaProvider } from './providers/apiOsobaProvider';
import type { KolegijUpis, OsobaPage } from './providers/apiOsobaProvider';
import { LocalOsobaProvider } from './providers/localOsobaProvider';
import { IOsobaProvider } from './providers/osobaProvider.interface';
import { getStudentPhotoUris } from './studentPhotoStorage';

class OsobaFacade {
  private apiProvider: ApiOsobaProvider;
  private localProvider: LocalOsobaProvider;

  constructor() {
    this.apiProvider = new ApiOsobaProvider();
    this.localProvider = new LocalOsobaProvider();
  }

  private async getProvider(): Promise<{ provider: IOsobaProvider; izvor: string }> {
    return { provider: this.apiProvider, izvor: IZVOR };
    // if (String(IZVOR) === 'lokalno') {
    //   return { provider: this.localProvider, izvor: Platform.OS === 'web' ? 'localStorage' : 'memorija' };
    // } else {
    //   return { provider: this.apiProvider, izvor: IZVOR };
    // }
  }

  private async includeStudentPhotos(osobe: Osoba[]): Promise<Osoba[]> {
    const photos = await getStudentPhotoUris(osobe.map(({ sifra }) => sifra));
    return osobe.map((osoba) => ({
      ...osoba,
      photoUri: photos[String(osoba.sifra)],
    }));
  }

  async getOsobe(): Promise<{ izvor: string; data: Osoba[] }> {
    const { provider, izvor } = await this.getProvider();
    const data = await this.includeStudentPhotos(await provider.getOsobe());
    return { izvor: izvor, data };
  }

  async getOsobePage(
    page: number,
    size: number,
    search: string,
    refresh = false
  ): Promise<OsobaPage> {
    const result = await this.apiProvider.getOsobePage(page, size, search, refresh);
    return { ...result, data: await this.includeStudentPhotos(result.data) };
  }

  async addOsoba(osoba: Osoba): Promise<{ izvor: string; data: Osoba }> {
    const { provider, izvor } = await this.getProvider();
    const data = await provider.addOsoba(osoba);
    return { izvor: izvor, data };
  }

  async updateOsoba(osoba: Osoba): Promise<{ izvor: string; success: boolean }> {
    const { provider, izvor } = await this.getProvider();
    const success = await provider.updateOsoba(osoba);
    return { izvor: izvor, success };
  }

  async deleteOsoba(sifra: number): Promise<{ izvor: string; success: boolean }> {
    const { provider, izvor } = await this.getProvider();
    const success = await provider.deleteOsoba(sifra);
    return { izvor: izvor, success };
  }

  async reloadDataFromJSON(): Promise<void> {
    const { provider } = await this.getProvider();
    await provider.reloadDataFromJSON();
  }

  async getOsobaBySifra(sifra: number): Promise<{ izvor: string; data: Osoba | null }> {
    const { provider, izvor } = await this.getProvider();
    const osoba = await provider.getOsobaBySifra(sifra);
    const data = osoba ? (await this.includeStudentPhotos([osoba]))[0] : null;
    return { izvor: izvor, data };
  }

  getKolegiji(sifraStudent: number): Promise<KolegijUpis[]> {
    return this.apiProvider.getKolegiji(sifraStudent);
  }

  upisiNaKolegij(sifraStudent: number, sifraKolegij: number): Promise<void> {
    return this.apiProvider.upisiNaKolegij(sifraStudent, sifraKolegij);
  }

  ispisiSaKolegija(sifraStudent: number, sifraKolegij: number): Promise<void> {
    return this.apiProvider.ispisiSaKolegija(sifraStudent, sifraKolegij);
  }

}

export const osobaFacade = new OsobaFacade();