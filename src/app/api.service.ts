
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);

  private readonly url = '/football-api/fixtures';

  private readonly headers = new HttpHeaders({
    'x-apisports-key': environment.apiFootballKey
  });

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  getLiveScores() {
    return this.http.get<any>(`${this.url}?live=all`, {
      headers: this.headers
    });
  }

  // Partidas de amanhã
  getUpcomingGames() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const date = this.formatDate(tomorrow);

    return this.http.get<any>(
      `${this.url}?date=${date}&timezone=America/Sao_Paulo`,
      { headers: this.headers }
    );
  }

  // Partidas de ontem
  getRecentGames() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const date = this.formatDate(yesterday);

    return this.http.get<any>(
      `${this.url}?date=${date}&timezone=America/Sao_Paulo`,
      { headers: this.headers }
    );
  }
}
