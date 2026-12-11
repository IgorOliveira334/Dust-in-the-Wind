import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonToolbar
} from '@ionic/angular/standalone';
import { register } from 'swiper/element/bundle';

import { NewsPage } from '../news/news.page';

register();

@Component({
  selector: 'app-folder',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './folder.page.html',
  styleUrls: ['./folder.page.scss'],
  imports: [
    NewsPage,
    IonContent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton
  ]
})
export class FolderPage {}
