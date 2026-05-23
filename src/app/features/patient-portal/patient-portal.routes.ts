import { Routes } from '@angular/router';

export const patientPortalRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./patient-portal-component/patient-portal-component').then(
        (m) => m.PatientPortalComponent,
      ),
  },
];
