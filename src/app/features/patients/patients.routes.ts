import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

const companyRoles = ['company_admin', 'dentist', 'nurse'];

export const patientRoutes: Routes = [
  {
    path: 'patients',
    canActivate: [roleGuard],
    data: { roles: companyRoles },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./patients-list-component/patients-list-component').then(
            (m) => m.PatientsListComponent,
          ),
      },
      {
        path: 'create',
        loadComponent: () =>
          import('./patient-form-component/patient-form-component').then(
            (m) => m.PatientFormComponent,
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./patient-detail-component/patient-detail-component').then(
            (m) => m.PatientDetailComponent,
          ),
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./patient-form-component/patient-form-component').then(
            (m) => m.PatientFormComponent,
          ),
      },
      {
        path: ':id/status/edit',
        loadComponent: () =>
          import('./patient-status-component/patient-status-component').then(
            (m) => m.PatientStatusComponent,
          ),
      },
      {
        path: ':id/tasks/create',
        loadComponent: () =>
          import('./patient-task-create-component/patient-task-create-component').then(
            (m) => m.PatientTaskCreateComponent,
          ),
      },
      {
        path: ':id/appointments/create',
        loadComponent: () =>
          import('./patient-appointment-create-component/patient-appointment-create-component').then(
            (m) => m.PatientAppointmentCreateComponent,
          ),
      },
      {
        path: ':id/interventions/create',
        loadComponent: () =>
          import('./patient-intervention-create-component/patient-intervention-create-component').then(
            (m) => m.PatientInterventionCreateComponent,
          ),
      },
    ],
  },
];
