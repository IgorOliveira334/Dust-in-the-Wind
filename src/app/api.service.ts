import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { throwError } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly url = 'https://v3.football.api-sports.io/fixtures?live=all';

  getLiveScores() {
    const apiKey = environment.apiFootballKey?.trim();
    if (!apiKey || apiKey === 'SUA_CHAVE_AQUI') {
      return throwError(() => new Error(
        'A chave da API-Football não foi configurada em src/environments/environment.ts.'
      ));
    }

    const headers = new HttpHeaders({ 'x-apisports-key': apiKey });
    return this.http.get<{ response?: unknown[] }>(this.url, { headers });
  }
}
