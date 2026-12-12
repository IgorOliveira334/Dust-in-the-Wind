 
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonSpinner
} from '@ionic/angular/standalone';

import { ApiService } from '../api.service';
import { Subject, timer, of } from 'rxjs';
import {
  switchMap,
  takeUntil,
  catchError,
  finalize
} from 'rxjs/operators';

type GamesTab = 'live' | 'upcoming' | 'recent';

@Component({
  selector: 'app-articles',
  templateUrl: './articles.component.html',
  styleUrls: ['./articles.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonSpinner
  ]
})
export class ArticlesComponent implements OnInit, OnDestroy {
  private apiService = inject(ApiService);
  private destroy$ = new Subject<void>();

  private upcomingLoaded = false;
  private recentLoaded = false;

  activeTab: GamesTab = 'live';

  liveGames: any[] = [];
  upcomingGames: any[] = [];
  recentGames: any[] = [];

  liveLoading = true;
  upcomingLoading = false;
  recentLoading = false;

  liveError = '';
  upcomingError = '';
  recentError = '';

  ngOnInit(): void {
    this.loadLiveScores();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  changeTab(tab: GamesTab): void {
    this.activeTab = tab;

    if (tab === 'upcoming' && !this.upcomingLoaded && !this.upcomingLoading) {
      this.loadUpcomingGames();
    }

    if (tab === 'recent' && !this.recentLoaded && !this.recentLoading) {
      this.loadRecentGames();
    }
  }

  private getApiError(data: any): string {
    const errors = data?.errors;

    if (!errors) return '';

    if (typeof errors === 'string') {
      return errors;
    }

    return Object.values(errors)
      .map(value => String(value))
      .join(' | ');
  }

  get visibleGames(): any[] {
    if (this.activeTab === 'upcoming') return this.upcomingGames;
    if (this.activeTab === 'recent') return this.recentGames;
    return this.liveGames;
  }

  get visibleLoading(): boolean {
    if (this.activeTab === 'upcoming') return this.upcomingLoading;
    if (this.activeTab === 'recent') return this.recentLoading;
    return this.liveLoading;
  }

  get visibleError(): string {
    if (this.activeTab === 'upcoming') return this.upcomingError;
    if (this.activeTab === 'recent') return this.recentError;
    return this.liveError;
  }

  get emptyMessage(): string {
    if (this.activeTab === 'upcoming') {
      return 'Não encontramos próximos jogos para amanhã.';
    }

    if (this.activeTab === 'recent') {
      return 'Nenhum resultado encontrado para ontem.';
    }

    return 'Não há jogos ao vivo disponíveis neste momento.';
  }

  get pageTitle(): string {
    if (this.activeTab === 'upcoming') return 'Próximos jogos';
    if (this.activeTab === 'recent') return 'Últimos resultados';
    return 'Placares ao vivo';
  }

  loadLiveScores(): void {
    // O backend mantém cache de 60 segundos para jogos ao vivo.
    // Atualizar nessa frequência evita atraso de 30 minutos sem exceder
    // a cota por usuário: consultas simultâneas reaproveitam o cache.
    timer(0, 60 * 1000).pipe(
      switchMap(() => {
        this.liveLoading = this.liveGames.length === 0;
        this.liveError = '';

        return this.apiService.getLiveScores().pipe(
          catchError(error => {
            console.error('Erro ao buscar jogos ao vivo:', error);
            this.liveError = 'Não foi possível carregar os jogos ao vivo.';
            return of(null);
          }),
          finalize(() => {
            this.liveLoading = false;
          })
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe(data => {
      if (!data) return;

      const apiError = this.getApiError(data);

      if (apiError) {
        this.liveError = `API-Football: ${apiError}`;
        this.liveGames = [];
        return;
      }

      this.liveGames = data?.response ?? [];
    });
  }

  loadUpcomingGames(): void {
    this.upcomingLoading = true;
    this.upcomingError = '';

    this.apiService.getUpcomingGames().pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.upcomingLoading = false;
      })
    ).subscribe({
      next: data => {
        const apiError = this.getApiError(data);

        if (apiError) {
          this.upcomingError = `API-Football: ${apiError}`;
          return;
        }

        this.upcomingGames = data?.response ?? [];
        this.upcomingLoaded = true;
      },
      error: error => {
        console.error('Erro ao buscar próximos jogos:', error);
        this.upcomingError = 'Não foi possível carregar os próximos jogos.';
      }
    });
  }

  loadRecentGames(): void {
    this.recentLoading = true;
    this.recentError = '';

    this.apiService.getRecentGames().pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.recentLoading = false;
      })
    ).subscribe({
      next: data => {
        const apiError = this.getApiError(data);

        if (apiError) {
          this.recentError = `API-Football: ${apiError}`;
          return;
        }

        this.recentGames = data?.response ?? [];
        this.recentLoaded = true;
      },
      error: error => {
        console.error('Erro ao buscar resultados:', error);
        this.recentError = 'Não foi possível carregar os últimos resultados.';
      }
    });
  }
}
