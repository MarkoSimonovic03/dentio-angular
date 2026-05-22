import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { authRoutes } from './features/auth/auth.routes';
import { dashboardRoutes } from './features/dashboard/dashboard.routes';
import { inviteRoutes } from './features/invites/invites.routes';
import { notFoundRoutes } from './features/not-found/not-found.routes';
import { patientPortalRoutes } from './features/patient-portal/patient-portal.routes';
import { patientRoutes } from './features/patients/patients.routes';
import { platformAdminRoutes } from './features/platform-admin/platform-admin.routes';
import { teamRoutes } from './features/team/team.routes';

export const routes: Routes = [
  ...authRoutes,
  ...inviteRoutes,
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/app-layout-component/app-layout-component').then(
        (m) => m.AppLayoutComponent,
      ),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      ...dashboardRoutes,
      ...patientPortalRoutes,
      ...patientRoutes,
      ...teamRoutes,
      ...platformAdminRoutes,
    ],
  },
  ...notFoundRoutes,
];
