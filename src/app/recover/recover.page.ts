import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonInput,
  IonButton
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-recover',
  templateUrl: './recover.page.html',
  styleUrls: ['./recover.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonInput,
    IonButton
  ]
})
export class RecoverPage {
  email = '';
  message = '';
  isError = false;

  recoverPassword(): void {
    const normalizedEmail = this.email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedEmail || !emailPattern.test(normalizedEmail)) {
      this.message = 'Informe um endereço de e-mail válido.';
      this.isError = true;
      return;
    }

    this.message =
      'Seu e-mail foi validado. O envio do link de recuperação será ativado quando o serviço estiver integrado.';
    this.isError = false;
  }
}
