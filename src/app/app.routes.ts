import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { roleGuard } from './core/guards/role.guard';

const companyRoles = ['company_admin', 'dentist', 'nurse'];

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'invites/accept/:token',
    loadComponent: () =>
      import('./features/invites/invite-accept.page').then((m) => m.InviteAcceptPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadComponent: () =>
          import('./features/dashboard/company-dashboard.page').then((m) => m.CompanyDashboardPage),
      },
      {
        path: 'patients',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadComponent: () =>
          import('./features/patients/patients-list.page').then((m) => m.PatientsListPage),
      },
      {
        path: 'patients/create',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadComponent: () =>
          import('./features/patients/patient-form.page').then((m) => m.PatientFormPage),
      },
      {
        path: 'patients/:id',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadComponent: () =>
          import('./features/patients/patient-detail.page').then((m) => m.PatientDetailPage),
      },
      {
        path: 'patients/:id/edit',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadComponent: () =>
          import('./features/patients/patient-form.page').then((m) => m.PatientFormPage),
      },
      {
        path: 'patients/:id/status/edit',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadComponent: () =>
          import('./features/patients/patient-status.page').then((m) => m.PatientStatusPage),
      },
      {
        path: 'patients/:id/tasks/create',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadComponent: () =>
          import('./features/patients/patient-task-create.page').then(
            (m) => m.PatientTaskCreatePage,
          ),
      },
      {
        path: 'patients/:id/appointments/create',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadComponent: () =>
          import('./features/patients/patient-appointment-create.page').then(
            (m) => m.PatientAppointmentCreatePage,
          ),
      },
      {
        path: 'patients/:id/interventions/create',
        canActivate: [roleGuard],
        data: { roles: companyRoles },
        loadComponent: () =>
          import('./features/patients/patient-intervention-create.page').then(
            (m) => m.PatientInterventionCreatePage,
          ),
      },
      {
        path: 'team/invites',
        canActivate: [roleGuard],
        data: { roles: ['company_admin'] },
        loadComponent: () =>
          import('./features/team/team-invites.page').then((m) => m.TeamInvitesPage),
      },
      {
        path: 'admin/dashboard',
        canActivate: [roleGuard],
        data: { roles: ['platform_admin'] },
        loadComponent: () =>
          import('./features/platform-admin/platform-dashboard.page').then(
            (m) => m.PlatformDashboardPage,
          ),
      },
      {
        path: 'admin/companies/:id',
        canActivate: [roleGuard],
        data: { roles: ['platform_admin'] },
        loadComponent: () =>
          import('./features/platform-admin/platform-company.page').then(
            (m) => m.PlatformCompanyPage,
          ),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found.page').then((m) => m.NotFoundPage),
  },
];
