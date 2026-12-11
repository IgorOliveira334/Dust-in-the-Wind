import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'folder/inbox',
    pathMatch: 'full'
  },
  {
    path: 'folder/:id',
    loadComponent: () =>
      import('./folder/folder.page').then((module) => module.FolderPage)
  },
  {
    path: 'perfil',
    loadComponent: () =>
      import('./perfil/perfil.page').then((module) => module.PerfilPage)
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login.page').then((module) => module.LoginPage)
  },
  {
    path: 'recover',
    loadComponent: () =>
      import('./recover/recover.page').then((module) => module.RecoverPage)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./register/register.page').then((module) => module.RegisterPage)
  },
  {
    path: 'placares',
    loadComponent: () =>
      import('./placares/placares.page').then((module) => module.PlacaresPage)
  },
  {
    path: 'chatbot',
    loadComponent: () =>
      import('./chatbot/chatbot.page').then((module) => module.ChatbotPage)
  },
  {
    path: '**',
    redirectTo: 'folder/inbox'
  }
];
