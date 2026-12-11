
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonContent,
  IonInput,
  IonButton,
  IonLabel,
  IonImg
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { ToastController } from '@ionic/angular';
import { ApiCommandoService } from '../api-commando.service';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonInput,
    IonButton,
    IonLabel,
    IonImg,
    FormsModule
  ]
})
export class LoginPage {
  email = '';
  password = '';
  showPassword = false;
  loading = false;

  private router = inject(Router);
  private storage = inject(ApiCommandoService);
  private toastController = inject(ToastController);

  async login(): Promise<void> {
    if (this.loading) return;

    const email = this.email.trim();

    if (!email || !this.password) {
      await this.showToast('Preencha o e-mail e a senha.', 'warning');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      await this.showToast('Digite um e-mail válido.', 'warning');
      return;
    }

    this.loading = true;

    try {
      const response = await fetch(
        `${environment.apiBaseUrl}/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password: this.password
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || 'Não foi possível realizar o login.'
        );
      }

      if (!data.token || !data.user) {
        throw new Error('O servidor retornou uma resposta inválida.');
      }

      await this.storage.set('token', data.token);
      await this.storage.set('user', JSON.stringify(data.user));

      this.password = '';
      this.showPassword = false;

      await this.showToast('Login realizado com sucesso!', 'success');
      await this.router.navigate(['/perfil']);

    } catch (error: unknown) {
      const message = error instanceof Error
        ? error.message
        : 'Não foi possível conectar ao servidor.';

      await this.showToast(message, 'danger');

    } finally {
      this.loading = false;
    }
  }

  async navigateToRegister(): Promise<void> {
    await this.router.navigate(['/register']);
  }

  async navigateToRecover(): Promise<void> {
    await this.router.navigate(['/recover']);
  }

  private async showToast(
    message: string,
    color: 'success' | 'warning' | 'danger'
  ): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'bottom',
      color
    });

    await toast.present();
  }
}
