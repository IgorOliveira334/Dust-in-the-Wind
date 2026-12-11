import { Component, ViewChild, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import {
  IonContent, IonHeader, IonToolbar, IonButtons, IonMenuButton,
  IonButton, IonIcon, IonSpinner, IonFooter
} from "@ionic/angular/standalone";
import { addIcons } from "ionicons";
import { sendOutline } from "ionicons/icons";
import { firstValueFrom } from "rxjs";
import { environment } from "../../environments/environment";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatResponse {
  message: string;
}

@Component({
  selector: "app-chatbot",
  templateUrl: "./chatbot.page.html",
  styleUrls: ["./chatbot.page.scss"],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonHeader, IonToolbar, IonButtons, IonMenuButton,
    IonButton, IonIcon, IonSpinner, IonFooter
  ]
})
export class ChatbotPage {
  @ViewChild(IonContent) content?: IonContent;

  private readonly http = inject(HttpClient);
  readonly messages: Message[] = [{
    role: "assistant",
    content: "Olá! Sou seu assistente de futebol. Pergunte-me sobre times, campeonatos ou partidas."
  }];

  userMessage = "";
  isLoading = false;

  constructor() {
    addIcons({ sendOutline });
  }

  useSuggestion(prompt: string): void {
    if (this.isLoading) return;
    this.userMessage = prompt;
    document.getElementById("chat-message")?.focus();
  }

  handleComposerKeydown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void this.sendMessage();
    }
  }

  async sendMessage(): Promise<void> {
    const currentMessage = this.userMessage.trim();
    if (!currentMessage || this.isLoading) return;

    if (currentMessage.length > 3000) {
      this.messages.push({
        role: "assistant",
        content: "Sua mensagem é muito longa. Envie até 3.000 caracteres."
      });
      return;
    }

    this.messages.push({ role: "user", content: currentMessage });
    this.userMessage = "";
    this.isLoading = true;
    await this.scrollToLatest();

    try {
      const history = this.messages
        .filter((message, index) => !(index === 0 && message.role === "assistant"))
        .slice(-10);

      const response = await firstValueFrom(
        this.http.post<ChatResponse>(`${environment.apiBaseUrl}/chat`, { messages: history })
      );

      const answer = response.message?.trim();
      this.messages.push({
        role: "assistant",
        content: answer || "Não recebi uma resposta válida do assistente."
      });
    } catch (error: unknown) {
      const message = error instanceof HttpErrorResponse &&
        typeof error.error?.message === "string"
        ? error.error.message
        : "Não foi possível falar com o assistente agora. Tente novamente.";
      this.messages.push({ role: "assistant", content: message });
    } finally {
      this.isLoading = false;
      await this.scrollToLatest();
    }
  }

  private async scrollToLatest(): Promise<void> {
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    await this.content?.scrollToBottom(250);
  }
}
