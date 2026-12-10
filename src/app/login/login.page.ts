import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonInput, IonButton, IonItem, IonLabel, IonImg } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { ApiCommandoService } from '../api-commando.service';
import { ToastController } from '@ionic/angular';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonContent, IonInput, IonButton, IonItem, IonLabel, FormsModule, IonImg]
})
export class LoginPage {
  email = '';
  password = '';
  isLoading = false;
  private readonly router = inject(Router);

  constructor(
    private readonly storage: ApiCommandoService,
    private readonly toastController: ToastController
  ) {}

  navigateToRegister() {
    this.router.navigate(['/register']);
  }

  navigateToRecover() {
    this.router.navigate(['/recover']);
  }

  async login() {
    const email = this.email.trim();
    if (!email || !this.password) {
      await this.showToast('Informe seu email e sua senha.', 'warning');
      return;
    }
    if (!environment.apiBaseUrl) {
      await this.showToast('Configure a URL do backend no environment antes de entrar.', 'danger');
      return;
    }

    this.isLoading = true;
    try {
      const response = await fetch(`${environment.apiBaseUrl.replace(/\/$/, '')}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, pswrd: this.password })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.message || `Não foi possível entrar (HTTP ${response.status}).`);
      }
      if (!data?.token) {
        throw new Error(data?.message || 'O servidor não retornou um token de autenticação.');
      }

      await this.storage.set('token', data.token);
      await this.storage.set('master', Boolean(data.master));
      this.password = '';
      await this.showToast(data.message || 'Login realizado com sucesso.', 'success');
      await this.router.navigate(['/perfil']);
    } catch (error) {
      console.error('Falha no login:', error);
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
