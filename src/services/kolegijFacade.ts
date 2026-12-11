import { Kolegij, KolegijDTO } from '@/models/kolegij';
import { ApiKolegijProvider } from './providers/apiKolegijProvider';
import type { StudentUpis } from './providers/apiKolegijProvider';

class KolegijFacade {
  private readonly apiProvider = new ApiKolegijProvider();

  getKolegiji(): Promise<Kolegij[]> {
    return this.apiProvider.getKolegiji();
  }

  getKolegijBySifra(sifra: number): Promise<Kolegij | null> {
    return this.apiProvider.getKolegijBySifra(sifra);
  }

  addKolegij(kolegij: KolegijDTO): Promise<Kolegij> {
    return this.apiProvider.addKolegij(kolegij);
  }

  updateKolegij(sifra: number, kolegij: KolegijDTO): Promise<boolean> {
    return this.apiProvider.updateKolegij(sifra, kolegij);
  }

  deleteKolegij(sifra: number): Promise<boolean> {
    return this.apiProvider.deleteKolegij(sifra);
  }

  getStudenti(sifraKolegij: number): Promise<StudentUpis[]> {
    return this.apiProvider.getStudenti(sifraKolegij);
  }

  dodajStudenta(sifraKolegij: number, sifraStudent: number): Promise<void> {
    return this.apiProvider.dodajStudenta(sifraKolegij, sifraStudent);
  }

  obrisiStudenta(sifraKolegij: number, sifraStudent: number): Promise<void> {
    return this.apiProvider.obrisiStudenta(sifraKolegij, sifraStudent);
  }
}

export const kolegijFacade = new KolegijFacade();
