import { Routes } from '@angular/router';

export const inviteRoutes: Routes = [
  {
    path: 'invites/accept/:token',
    loadComponent: () =>
      import('./invite-accept-component/invite-accept-component').then(
        (m) => m.InviteAcceptComponent,
      ),
  },
];
