import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const roleGuard: CanActivateFn = (route) => {

  const auth = inject(AuthService);
  const router = inject(Router);

  const role = route.data['role'];

  if (auth.isAuthenticated() && auth.hasRole(role)) {
    return true;
  }

  return router.createUrlTree(['/access-denied']);
};

export const homeGuard: CanActivateFn = () => {

  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.hasRole('CONSEILLER')) {
    return router.createUrlTree(['/advisor/credits']);
  }

  if (auth.hasRole('CLIENT')) {
    return router.createUrlTree(['/client/credits']);
  }

  return router.createUrlTree(['/access-denied']);
};
