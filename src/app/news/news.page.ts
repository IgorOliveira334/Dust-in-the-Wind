import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonSpinner,
  IonImg
} from '@ionic/angular/standalone';
import { environment } from '../../environments/environment';

interface NewsArticle {
  title: string;
  description: string;
  image_url: string;
  link: string;
  pubDate: string;
  source_id: string;
}

interface NewsApiResponse {
  status?: string;
  results?: NewsArticle[];
  message?: string;
}

@Component({
  selector: 'app-news',
  templateUrl: './news.page.html',
  styleUrls: ['./news.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonSpinner,
    IonImg
  ]
})
export class NewsPage implements OnInit {
  news: NewsArticle[] = [];
  isLoading = true;
  error: string | null = null;

  ngOnInit(): void {
    this.loadNews();
  }

  async loadNews(): Promise<void> {
    this.isLoading = true;
    this.error = null;

    try {
      const apiKey = environment.newsApiKey;

      if (!apiKey) {
        throw new Error('A chave da API de notícias não está configurada.');
      }

      const params = new URLSearchParams({
        apikey: apiKey,
        q: 'futebol',
        language: 'pt'
      });

      const response = await fetch(
        `https://newsdata.io/api/1/latest?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`Erro na API de notícias (HTTP ${response.status}).`);
      }

      const data: NewsApiResponse = await response.json();

      if (data.status === 'error') {
        throw new Error(data.message || 'A API recusou a solicitação.');
      }

      this.news = (data.results || []).filter(
        article =>
          !!article.title &&
          !!article.link &&
          !!article.image_url
      );

      if (this.news.length === 0) {
        this.error = 'Nenhuma notícia de futebol disponível no momento.';
      }
    } catch (error: unknown) {
      console.error('Erro ao carregar notícias:', error);

      this.news = [];
      this.error = error instanceof Error
        ? error.message
        : 'Não foi possível carregar as notícias. Tente novamente.';
    } finally {
      this.isLoading = false;
    }
  }

  openNewsLink(url: string): void {
    try {
      const parsedUrl = new URL(url);

      if (parsedUrl.protocol !== 'https:') {
        return;
      }

      window.open(parsedUrl.href, '_blank', 'noopener,noreferrer');
    } catch {
      console.error('Link de notícia inválido.');
    }
  }
}
