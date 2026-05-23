import { Routes } from '@angular/router';

export const platformAdminRoutes: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./platform-dashboard-component/platform-dashboard-component').then(
        (m) => m.PlatformDashboardComponent,
      ),
  },
  {
    path: 'companies/:id',
    loadComponent: () =>
      import('./platform-company-detail-component/platform-company-detail-component').then(
        (m) => m.PlatformCompanyDetailComponent,
      ),
  },
];
