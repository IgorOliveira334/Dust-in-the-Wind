import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent, IonHeader, IonToolbar, IonButtons, IonMenuButton,
  IonAvatar, IonList, IonItem, IonLabel, IonButton
} from '@ionic/angular/standalone';
import { ApiCommandoService } from '../api-commando.service';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonToolbar, IonButtons, IonMenuButton,
    IonAvatar, IonList, IonItem, IonLabel, IonButton
  ]
})
export class PerfilPage implements OnInit {
  public isAuthenticated = false;
  public isLoading = true;
  public isAdmin = false;

  constructor(
    private readonly storage: ApiCommandoService,
    private readonly router: Router
  ) {}

  async ngOnInit() {
    try {
      const token = await this.storage.get('token');
      this.isAuthenticated = Boolean(token);
      this.isAdmin = Boolean(await this.storage.get('master'));
      if (!this.isAuthenticated) {
        await this.router.navigate(['/login']);
      }
    } catch (error) {
      console.error('Não foi possível carregar a sessão:', error);
      await this.router.navigate(['/login']);
    } finally {
      this.isLoading = false;
    }
  }

  async logout() {
    await this.storage.remove('token');
    await this.storage.remove('master');
    this.isAuthenticated = false;
    await this.router.navigate(['/login']);
  }
}
