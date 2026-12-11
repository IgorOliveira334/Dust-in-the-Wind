import { Component, OnInit } from "@angular/core";
import { CommonModule, DatePipe } from "@angular/common";
import { environment } from "../../environments/environment";
import {
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle,
  IonCardContent, IonSpinner, IonImg
} from "@ionic/angular/standalone";

interface NewsArticle {
  title: string;
  description?: string | null;
  image_url?: string | null;
  link: string;
  pubDate?: string | null;
  source_id?: string | null;
}

interface NewsApiResponse {
  status?: string;
  results?: NewsArticle[];
  message?: string;
}

@Component({
  selector: "app-news",
  templateUrl: "./news.page.html",
  styleUrls: ["./news.page.scss"],
  standalone: true,
  imports: [
    CommonModule, DatePipe,
    IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle,
    IonCardContent, IonSpinner, IonImg
  ]
})
export class NewsPage implements OnInit {
  news: NewsArticle[] = [];
  isLoading = true;
  error: string | null = null;

  ngOnInit(): void {
    void this.loadNews();
  }

  async loadNews(): Promise<void> {
    if (this.isLoading && this.news.length > 0) return;
    this.isLoading = true;
    this.error = null;

    try {
      const response = await fetch(`${environment.apiBaseUrl}/news/latest`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(12000)
      });

      const data: NewsApiResponse = await response.json().catch(() => ({}));

      if (!response.ok || data.status === "error") {
        throw new Error(data.message || `Não foi possível carregar as notícias (HTTP ${response.status}).`);
      }

      this.news = (data.results ?? []).filter(article =>
        typeof article.title === "string" &&
        article.title.trim().length > 0 &&
        typeof article.link === "string" &&
        article.link.trim().length > 0
      );

      if (this.news.length === 0) {
        this.error = "Nenhuma notícia disponível no momento. Tente novamente mais tarde.";
      }
    } catch (error: unknown) {
      console.error("Erro ao carregar notícias:", error);
      this.news = [];
      this.error = error instanceof Error
        ? error.message
        : "Não foi possível carregar as notícias. Tente novamente.";
    } finally {
      this.isLoading = false;
    }
  }

  openNewsLink(url: string): void {
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol !== "https:") return;
      window.open(parsedUrl.href, "_blank", "noopener,noreferrer");
    } catch {
      console.error("Link de notícia inválido.");
    }
  }
}
