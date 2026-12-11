import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonMenu, IonContent, IonList, IonListHeader, IonMenuToggle,
  IonItem, IonIcon, IonLabel, IonApp, IonRouterOutlet
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  homeOutline,
  personOutline,
  footballOutline,
  chatbubblesOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    IonApp,
    RouterLink,
    IonRouterOutlet,
    RouterLinkActive,
    IonMenu,
    IonContent,
    IonList,
    IonListHeader,
    IonMenuToggle,
    IonItem,
    IonIcon,
    IonLabel
  ],
})
export class AppComponent {
  public appPages = [
    { title: 'Home', url: '/folder/inbox', icon: 'home-outline' },
    { title: 'Placares ao Vivo', url: '/placares', icon: 'football-outline' },
    { title: 'Chatbot', url: '/chatbot', icon: 'chatbubbles-outline' },
    { title: 'Perfil', url: '/perfil', icon: 'person-outline' },
    { title: 'Login', url: '/login', icon: 'person-outline' },
  ];

  constructor() {
    addIcons({
      homeOutline,
      personOutline,
      footballOutline,
      chatbubblesOutline,
    });
  }
}
