import { KOLEGIJ_API_URL } from '@/constants';
import { Kolegij, KolegijDTO } from '@/models/kolegij';
import { Osoba } from '@/models/osoba';
import { apiClient } from '@/services/apiClient';

export interface KolegijUpis extends Kolegij {
  datumDodavanja?: string;
}

export interface StudentUpis extends Osoba {
  datumDodavanja?: string;
}

export class ApiKolegijProvider {
  async getKolegiji(): Promise<Kolegij[]> {
    const response = await apiClient.get<Kolegij[]>(`${KOLEGIJ_API_URL}/get`);
    return response.data;
  }

  async getKolegijBySifra(sifra: number): Promise<Kolegij | null> {
    const response = await apiClient.get<Kolegij>(`${KOLEGIJ_API_URL}/getBySifra`, {
      params: { sifra },
      validateStatus: (status) => status < 500,
    });

    if (response.status === 204) return null;
    if (response.status === 200) return response.data;
    throw new Error(this.getErrorMessage(response.data, response.status));
  }

  async addKolegij(kolegij: KolegijDTO): Promise<Kolegij> {
    const response = await apiClient.post<Kolegij>(
      `${KOLEGIJ_API_URL}/post`,
      kolegij,
      {
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        validateStatus: (status) => status < 500,
      }
    );

    if (response.status === 200 || response.status === 201) return response.data;
    throw new Error(this.getErrorMessage(response.data, response.status));
  }

  async updateKolegij(sifra: number, kolegij: KolegijDTO): Promise<boolean> {
    const response = await apiClient.put(`${KOLEGIJ_API_URL}/put`, kolegij, {
      params: { sifra },
      headers: {
        accept: 'text/plain',
        'Content-Type': 'application/json',
      },
      validateStatus: (status) => status < 500,
    });

    if (response.status === 200) return true;
    if (response.status < 500) return false;
    throw new Error(this.getErrorMessage(response.data, response.status));
  }

  async deleteKolegij(sifra: number): Promise<boolean> {
    const response = await apiClient.delete(`${KOLEGIJ_API_URL}/delete`, {
      params: { sifra },
      headers: { accept: 'text/plain' },
      validateStatus: (status) => status < 500,
    });

    if (response.status === 200) return true;
    if (response.status < 500) return false;
    throw new Error(this.getErrorMessage(response.data, response.status));
  }

  async getStudenti(sifraKolegij: number): Promise<StudentUpis[]> {
    const response = await apiClient.get<StudentUpis[]>(`${KOLEGIJ_API_URL}/getStudenti`, {
      params: { sifraKolegij },
    });
    return response.data.map((student) => ({
      ...student,
      sifra: Number(student.sifra),
    }));
  }

  async dodajStudenta(sifraKolegij: number, sifraStudent: number): Promise<void> {
    const response = await apiClient.post(
      `${KOLEGIJ_API_URL}/dodajStudenta`,
      null,
      {
        params: { sifraKolegij, sifraStudent },
        validateStatus: (status) => status < 500,
      }
    );
    if (response.status !== 201 && response.status !== 200) {
      throw new Error(this.getErrorMessage(response.data, response.status));
    }
  }

  async obrisiStudenta(sifraKolegij: number, sifraStudent: number): Promise<void> {
    const response = await apiClient.delete(`${KOLEGIJ_API_URL}/obrisiStudenta`, {
      params: { sifraKolegij, sifraStudent },
      validateStatus: (status) => status < 500,
    });
    if (response.status !== 200) {
      throw new Error(this.getErrorMessage(response.data, response.status));
    }
  }

  private getErrorMessage(data: unknown, status: number): string {
    if (typeof data === 'string' && data.trim()) return data;
    if (data && typeof data === 'object') {
      const message = Object.values(data).find(
        (value): value is string => typeof value === 'string' && value.trim().length > 0
      );
      if (message) return message;
    }
    return `Poslužitelj je vratio pogrešku (${status}).`;
  }
}
