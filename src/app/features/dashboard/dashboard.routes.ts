import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

const companyRoles = ['company_admin', 'dentist', 'nurse'];

export const dashboardRoutes: Routes = [
  {
    path: 'dashboard',
    canActivate: [roleGuard],
    data: { roles: companyRoles },
    loadComponent: () =>
      import('./company-dashboard-component/company-dashboard-component').then(
        (m) => m.CompanyDashboardComponent,
      ),
  },
];
