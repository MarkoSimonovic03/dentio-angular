import { Routes } from '@angular/router';

export const notFoundRoutes: Routes = [
  {
    path: '**',
    loadComponent: () =>
      import('./not-found-component/not-found-component').then((m) => m.NotFoundComponent),
  },
];
