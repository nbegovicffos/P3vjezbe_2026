import { API_URL } from '@/constants';
import { apiClient } from '@/services/apiClient';
import { isAxiosError } from 'axios';
import { Osoba } from '../../models/osoba';
import { Kolegij } from '../../models/kolegij';
import { IOsobaProvider } from './osobaProvider.interface';

export interface KolegijUpis extends Kolegij {
  datumDodavanja?: string;
}

interface StudentResponse {
  sifra: number;
  ime: string;
  prezime: string;
  jmbag: string;
}

export interface OsobaPage {
  data: Osoba[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

interface StudentPageResponse {
  content: StudentResponse[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

const toOsoba = (student: StudentResponse): Osoba => ({
  sifra: Number(student.sifra),
  ime: student.ime,
  prezime: student.prezime,
  jmbag: student.jmbag,
});

export class ApiOsobaProvider implements IOsobaProvider {
  private legacyStudents: StudentResponse[] | null = null;

  async getOsobe(): Promise<Osoba[]> {
    const response = await apiClient.get<StudentResponse[]>(`${API_URL}/get`);
    return response.data.map(toOsoba);
  }

  async getOsobePage(
    page: number,
    size: number,
    search: string,
    refresh = false
  ): Promise<OsobaPage> {
    try {
      const response = await apiClient.get<StudentPageResponse>(`${API_URL}/page`, {
        params: { page, size, search },
      });

      return {
        data: response.data.content.map(toOsoba),
        page: response.data.number,
        size: response.data.size,
        totalElements: response.data.totalElements,
        totalPages: response.data.totalPages,
        last: response.data.last,
      };
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== 404) {
        throw error;
      }

      if (refresh || !this.legacyStudents) {
        this.legacyStudents = (
          await apiClient.get<StudentResponse[]>(`${API_URL}/get`)
        ).data;
      }
      const normalizedSearch = search.trim().toLocaleLowerCase();
      const filtered = normalizedSearch
        ? this.legacyStudents.filter(({ ime, prezime }) =>
            ime.toLocaleLowerCase().includes(normalizedSearch)
            || prezime.toLocaleLowerCase().includes(normalizedSearch)
          )
        : this.legacyStudents;

      return {
        data: filtered.map(toOsoba),
        page: 0,
        size: filtered.length,
        totalElements: filtered.length,
        totalPages: filtered.length ? 1 : 0,
        last: true,
      };
    }
  }

  async getOsobaBySifra(sifra: number): Promise<Osoba | null> {
    const response = await apiClient.get<StudentResponse>(`${API_URL}/getBySifra`, {
      params: { sifra },
    });
    return response.status === 200 ? toOsoba(response.data) : null;
  }

  async addOsoba(osoba: Osoba): Promise<Osoba> {
    const response = await apiClient.post(
      `${API_URL}/post`,
      {
        ime: osoba.ime,
        prezime: osoba.prezime,
        jmbag: osoba.jmbag,
      },
      {
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        validateStatus: (status) => status < 500,
      }
    );

    if (response.status === 200 || response.status === 201) {
      this.legacyStudents = null;
      return {
        ...osoba,
        sifra: Number(response.data.sifra ?? response.data),
      };
    }

    if (response.status === 400) {
      const poruka =
        typeof response.data === 'string'
          ? response.data
          : response.data?.jmbag ||
            Object.values(response.data || {}).join('\n') ||
            'Neispravni podaci.';
      throw new Error(poruka);
    }

    throw new Error(`Neočekivani odgovor poslužitelja (${response.status})`);
  }

  async updateOsoba(osoba: Osoba): Promise<boolean> {
    const response = await apiClient.put(
      `${API_URL}/put`,
      {
        ime: osoba.ime,
        prezime: osoba.prezime,
        jmbag: osoba.jmbag,
      },
      {
        params: { sifra: osoba.sifra },
        headers: {
          accept: 'text/plain',
          'Content-Type': 'application/json',
        },
        validateStatus: (status) => status < 500,
      }
    );

    if (response.status !== 200) {
      throw new Error(this.getStudentErrorMessage(response.data, response.status));
    }

    this.legacyStudents = null;
    return true;
  }

  async deleteOsoba(sifra: number): Promise<boolean> {
    const response = await apiClient.delete(`${API_URL}/delete`, {
      params: { sifra },
      headers: { accept: 'text/html' },
    });

    if (response.status === 200) this.legacyStudents = null;
    return response.status === 200;
  }

  async reloadDataFromJSON(): Promise<void> {
    // API provider has no local data to reload.
  }

  async getKolegiji(sifraStudent: number): Promise<KolegijUpis[]> {
    const response = await apiClient.get<KolegijUpis[]>(`${API_URL}/getKolegiji`, {
      params: { sifraStudent },
    });
    return response.data.map((kolegij) => ({
      ...kolegij,
      sifra: Number(kolegij.sifra),
    }));
  }

  async upisiNaKolegij(sifraStudent: number, sifraKolegij: number): Promise<void> {
    const response = await apiClient.post(
      `${API_URL}/upisiNaKolegij`,
      null,
      {
        params: { sifraStudent, sifraKolegij },
        validateStatus: (status) => status < 500,
      }
    );
    if (response.status !== 201 && response.status !== 200) {
      throw new Error(this.getEnrollmentError(response.data, response.status));
    }
  }

  async ispisiSaKolegija(sifraStudent: number, sifraKolegij: number): Promise<void> {
    const response = await apiClient.delete(`${API_URL}/ispisiSaKolegija`, {
      params: { sifraStudent, sifraKolegij },
      validateStatus: (status) => status < 500,
    });
    if (response.status !== 200) {
      throw new Error(this.getEnrollmentError(response.data, response.status));
    }
  }

  private getEnrollmentError(data: unknown, status: number): string {
    if (typeof data === 'string' && data.trim()) return data;
    if (data && typeof data === 'object') {
      const message = Object.values(data).find(
        (value): value is string => typeof value === 'string' && value.trim().length > 0
      );
      if (message) return message;
    }
    return `Poslužitelj je vratio pogrešku (${status}).`;
  }

  private getStudentErrorMessage(data: unknown, status: number): string {
    if (status === 401) return 'Prijava je istekla. Prijavite se ponovno.';
    if (typeof data === 'string' && data.trim()) return data;
    if (data && typeof data === 'object') {
      const message = Object.values(data).find(
        (value): value is string => typeof value === 'string' && value.trim().length > 0
      );
      if (message) return message;
    }
    return `Poslužitelj je odbio ažuriranje studenta (${status}).`;
  }

}
