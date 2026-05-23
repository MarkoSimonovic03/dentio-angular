import { Routes } from '@angular/router';

export const teamRoutes: Routes = [
  {
    path: 'invites',
    loadComponent: () =>
      import('./team-invites-component/team-invites-component').then((m) => m.TeamInvitesComponent),
  },
];
