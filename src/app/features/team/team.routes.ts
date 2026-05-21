import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards/role.guard';

export const teamRoutes: Routes = [
  {
    path: 'team',
    canActivate: [roleGuard],
    data: { roles: ['company_admin'] },
    children: [
      {
        path: 'invites',
        loadComponent: () =>
          import('./team-invites-component/team-invites-component').then(
            (m) => m.TeamInvitesComponent,
          ),
      },
    ],
  },
];
