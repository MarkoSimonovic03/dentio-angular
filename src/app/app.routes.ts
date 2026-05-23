import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { notFoundRoutes } from './features/not-found/not-found.routes';
import { roleGuard } from './core/guards/role.guard';

const companyRoles = ['company_admin', 'dentist', 'nurse'];

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.authRoutes),
  },
  {
    path: 'invites/accept/:token',
    loadChildren: () => import('./features/invites/invites.routes').then((m) => m.inviteRoutes),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/app-layout-component/app-layout-component').then(
        (m) => m.AppLayoutComponent,
      ),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then((m) => m.dashboardRoutes),
      },
      {
        path: 'patient-portal',
        canActivate: [roleGuard],
        data: { roles: ['patient'] },
        loadChildren: () =>
          import('./features/patient-portal/patient-portal.routes').then(
            (m) => m.patientPortalRoutes,
          ),
      },
      {
        path: 'patients',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadChildren: () =>
          import('./features/patients/patients.routes').then((m) => m.patientRoutes),
      },
      {
        path: 'team',
        canActivate: [roleGuard],
        data: { roles: ['company_admin'] },
        loadChildren: () => import('./features/team/team.routes').then((m) => m.teamRoutes),
      },
      {
        path: 'admin',
        canActivate: [roleGuard],
        data: { roles: ['platform_admin'] },
        loadChildren: () =>
          import('./features/platform-admin/platform-admin.routes').then(
            (m) => m.platformAdminRoutes,
          ),
      },
    ],
  },
  ...notFoundRoutes,
];
