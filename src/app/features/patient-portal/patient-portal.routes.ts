import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const patientPortalRoutes: Routes = [
  {
    path: 'patient-portal',
    canActivate: [roleGuard],
    data: { roles: ['patient'] },
    loadComponent: () =>
      import('./patient-portal-component/patient-portal-component').then(
        (m) => m.PatientPortalComponent,
      ),
  },
];
