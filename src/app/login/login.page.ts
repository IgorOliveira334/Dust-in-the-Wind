import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonInput, IonButton, IonItem, IonLabel, IonImg } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { ApiCommandoService } from '../api-commando.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonInput,
    IonButton,
    IonItem,
    IonLabel,
    FormsModule,
    IonImg,
  ]
})
export class LoginPage implements OnInit {
  email = '';
  password = '';
  private router: Router = inject(Router);

  constructor(
    private storage: ApiCommandoService,
    private toastController: ToastController
  ) {}

  ngOnInit() {}

  navigateToRegister() {
    this.router.navigate(['/register']);
  }

  async login() {
    if (!this.email.trim() || !this.password) {
      await this.showToast('Informe seu e-mail e sua senha.', 'warning');
      return;
    }

    await this.compLogin(this.email.trim(), this.password);
  }

  async compLogin(logInEmail: string, logInSenha: string) {
    const body = JSON.stringify({ email: logInEmail, pswrd: logInSenha });

    try {
      // TODO: mover a URL para a configuração de ambiente e usar o endpoint
      // HTTPS do backend antes de publicar uma versão de produção.
      const response = await fetch('http://localhost:8080/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });

      if (!response.ok) {
        throw new Error('Não foi possível entrar. Verifique seus dados e tente novamente.');
      }

      const data = await response.json();

      if (!data?.token) {
        throw new Error('O servidor não retornou um token de autenticação válido.');
      }

      await this.storage.set('token', data.token);
      if (data.master !== undefined) {
        await this.storage.set('master', String(data.master));
      }

      await this.showToast(data.message || 'Login realizado com sucesso.', 'success');
    } catch (error) {
      console.error('Falha no login:', error instanceof Error ? error.message : 'Erro inesperado');
      await this.showToast(
        error instanceof Error ? error.message : 'Erro inesperado ao conectar ao servidor.',
        'danger'
      );
    }
  }

  private async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'bottom',
      color,
    });
    await toast.present();
  }
}
