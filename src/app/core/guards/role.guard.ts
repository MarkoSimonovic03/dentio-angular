import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { Role } from '../models/dentio.models';
import { AuthStore } from '../store/auth.store';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthStore);
  const router = inject(Router);
  const roles = (route.data['roles'] ?? []) as Role[];
  return auth.ensureUser().pipe(
    map((user) => {
      if (!user) return router.createUrlTree(['/login']);
      if (roles.length === 0 || roles.includes(user.role)) return true;
      return router.createUrlTree([
        user.role === 'platform_admin' ? '/admin/dashboard' : '/dashboard',
      ]);
    }),
  );
};
