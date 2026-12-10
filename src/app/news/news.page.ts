import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonSpinner, IonImg, IonButton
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

@Component({
  selector: 'app-news',
  templateUrl: './news.page.html',
  styleUrls: ['./news.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, DatePipe,
    IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
    IonSpinner, IonImg, IonButton
  ]
})
export class NewsPage implements OnInit {
  news: NewsArticle[] = [];
  isLoading = false;
  error: string | null = null;

  ngOnInit() {
    this.loadNews();
  }

  async loadNews() {
    this.isLoading = true;
    this.error = null;

    const apiKey = environment.newsApiKey?.trim();
    if (!apiKey || apiKey === 'SUA_CHAVE_AQUI') {
      this.error = 'A chave da NewsData não está configurada. Configure-a no servidor; não publique chaves privadas no frontend.';
      this.isLoading = false;
      return;
    }

    try {
      const params = new URLSearchParams({
        apikey: apiKey,
        q: 'futebol',
        language: 'pt'
      });
      const response = await fetch(`https://newsdata.io/api/1/latest?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`A API de notícias respondeu com HTTP ${response.status}.`);
      }

      const data = await response.json();
      this.news = Array.isArray(data?.results)
        ? data.results.filter((article: NewsArticle) => Boolean(article.image_url))
        : [];

      if (this.news.length === 0) {
        this.error = 'Nenhuma notícia com imagem foi encontrada.';
      }
    } catch (error) {
      console.error('Erro ao carregar notícias:', error);
      this.error = error instanceof Error
        ? error.message
        : 'Falha ao carregar notícias. Tente novamente mais tarde.';
    } finally {
      this.isLoading = false;
    }
  }

  openNewsLink(url: string) {
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') {
        window.open(parsedUrl.toString(), '_blank', 'noopener,noreferrer');
      }
    } catch {
      console.warn('Link de notícia inválido.');
    }
  }
}
