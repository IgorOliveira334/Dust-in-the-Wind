import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent, IonInput, IonButton, IonItem, IonLabel, IonImg
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { ToastController } from '@ionic/angular';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [IonContent, IonInput, IonButton, IonItem, IonLabel, FormsModule, IonImg]
})
export class RegisterPage {
  email = '';
  password = '';
  name = '';
  isLoading = false;
  private readonly router = inject(Router);

  constructor(private readonly toastController: ToastController) {}

  async register() {
    const name = this.name.trim();
    const email = this.email.trim();

    if (!name || !email || !this.password) {
      await this.showToast('Preencha nome, email e senha.', 'warning');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      await this.showToast('Informe um email válido.', 'warning');
      return;
    }
    if (this.password.length < 8) {
      await this.showToast('A senha deve ter pelo menos 8 caracteres.', 'warning');
      return;
    }
    if (!environment.apiBaseUrl) {
      await this.showToast('Configure a URL do backend antes de cadastrar.', 'danger');
      return;
    }

    this.isLoading = true;
    try {
      const response = await fetch(`${environment.apiBaseUrl.replace(/\/$/, '')}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // O cadastro público não pode conceder privilégios administrativos.
        body: JSON.stringify({ name, email, pswrd: this.password })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.message || `Não foi possível cadastrar (HTTP ${response.status}).`);
      }

      this.password = '';
      await this.showToast(data?.message || 'Cadastro realizado. Faça seu login.', 'success');
      await this.router.navigate(['/login']);
    } catch (error) {
      console.error('Falha no cadastro:', error);
      await this.showToast(error instanceof Error ? error.message : 'Não foi possível conectar ao servidor.', 'danger');
    } finally {
      this.isLoading = false;
    }
  }

  private async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message, duration: 2500, position: 'bottom', color
    });
    await toast.present();
  }
}
