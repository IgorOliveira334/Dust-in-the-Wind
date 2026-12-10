import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonItem,
  IonLabel, IonInput, IonButton
} from '@ionic/angular/standalone';
import { ToastController } from '@ionic/angular';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-recover',
  templateUrl: './recover.page.html',
  styleUrls: ['./recover.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, IonItem,
    IonLabel, IonInput, IonButton, CommonModule, FormsModule
  ]
})
export class RecoverPage {
  email = '';
  isLoading = false;

  constructor(private readonly toastController: ToastController) {}

  async recover() {
    const email = this.email.trim();
    if (!email) {
      await this.showToast('Informe seu email.', 'warning');
      return;
    }
    if (!environment.apiBaseUrl) {
      await this.showToast('Configure a URL do backend antes de solicitar a recuperação.', 'danger');
      return;
    }

    this.isLoading = true;
    try {
      const response = await fetch(
        `${environment.apiBaseUrl.replace(/\/$/, '')}/users/login/recover`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.message || `Não foi possível solicitar a recuperação (HTTP ${response.status}).`);
      }
      await this.showToast(data?.message || 'Se o email estiver cadastrado, você receberá as instruções de recuperação.', 'success');
    } catch (error) {
      console.error('Erro na recuperação de senha:', error);
      await this.showToast(error instanceof Error ? error.message : 'Não foi possível conectar ao servidor.', 'danger');
    } finally {
      this.isLoading = false;
    }
  }

  private async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message, duration: 3000, position: 'bottom', color
    });
    await toast.present();
  }
}
