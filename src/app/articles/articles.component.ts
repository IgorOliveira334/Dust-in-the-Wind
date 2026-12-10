import { Component, inject, OnInit } from '@angular/core';
import { ApiService } from '../api.service';
import { CommonModule } from '@angular/common';
import {
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonLabel,
  IonGrid, IonRow, IonCol, IonSpinner, IonButton
} from '@ionic/angular/standalone';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'articles',
  templateUrl: './articles.component.html',
  styleUrls: ['./articles.component.scss'],
  standalone: true,
  imports: [
    CommonModule, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonLabel, IonGrid, IonRow, IonCol, IonSpinner, IonButton
  ]
})
export class ArticlesComponent implements OnInit {
  public liveGames: any[] = [];
  public isLoading = false;
  public errorMessage: string | null = null;
  private readonly apiService = inject(ApiService);

  ngOnInit() {
    this.loadLiveScores();
  }

  loadLiveScores() {
    this.isLoading = true;
    this.errorMessage = null;

    this.apiService.getLiveScores().pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: (data: any) => {
        this.liveGames = Array.isArray(data?.response) ? data.response : [];
      },
      error: (error: unknown) => {
        console.error('Erro ao buscar jogos ao vivo:', error);
        this.liveGames = [];
        this.errorMessage = error instanceof Error
          ? error.message
          : 'Não foi possível carregar os placares. Verifique a conexão e a configuração da API.';
      }
    });
  }
}
