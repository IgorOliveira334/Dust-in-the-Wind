
// src/main.ts

import { enableProdMode, importProvidersFrom } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { HttpClientModule } from '@angular/common/http';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { environment } from './environments/environment';

import { addIcons } from 'ionicons';
import { mail, football, person, tvOutline } from 'ionicons/icons';
import { IonicStorageModule } from '@ionic/storage-angular';
import { Drivers } from '@ionic/storage';

if (environment.production) {
  enableProdMode();
}

addIcons({ mail, football, person, tvOutline });

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes),

    // Registro do HttpClient para as requisições da API
    importProvidersFrom(HttpClientModule),

    // Configuração do armazenamento
    importProvidersFrom(
      IonicStorageModule.forRoot({
        name: 'userDb',
        driverOrder: [Drivers.IndexedDB]
      })
    ),
  ],
});
