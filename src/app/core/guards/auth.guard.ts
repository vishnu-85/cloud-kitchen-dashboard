import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};

export const roleGuard: CanActivateChildFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const user = authService.getCurrentUser();
  const roleName = (user?.role_name ?? user?.roleName ?? '').trim().toLowerCase();

  if (roleName === 'admin') {
    return true;
  }

  if (roleName === 'kitchen' && /^\/admin\/(products|orders)(\/|$)/.test(state.url)) {
    return true;
  }

  return router.createUrlTree([roleName === 'kitchen' ? '/admin/products' : '/login']);
};
