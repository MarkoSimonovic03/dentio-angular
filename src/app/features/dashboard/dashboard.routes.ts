import { Routes } from '@angular/router';

export const dashboardRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./company-dashboard-component/company-dashboard-component').then(
        (m) => m.CompanyDashboardComponent,
      ),
  },
];
