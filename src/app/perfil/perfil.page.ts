import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonAvatar,
  IonButton,
  IonTitle,
  IonInput,
  IonItem,
  IonLabel
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonAvatar,
    IonButton,
    IonTitle,
    IonInput,
    IonItem,
    IonLabel
  ],
})
export class PerfilPage implements OnInit {
  public nome: string = 'Nome do Usuário';
  public senha: string = '';

  constructor() {}

  ngOnInit() {}

  alterarPerfil() {
    this.nome = this.nome.trim();

    if (!this.nome) {
      alert('Por favor, informe seu nome.');
      return;
    }

    if (this.senha && this.senha.length < 6) {
      alert('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    this.senha = '';

    alert(
      'Dados atualizados nesta tela! A gravação permanente da conta ainda precisa ser conectada ao backend.'
    );
  }
}
