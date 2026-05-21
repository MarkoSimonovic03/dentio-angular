import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const platformAdminRoutes: Routes = [
  {
    path: 'admin',
    canActivate: [roleGuard],
    data: { roles: ['platform_admin'] },
    children: [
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
    ],
  },
];
