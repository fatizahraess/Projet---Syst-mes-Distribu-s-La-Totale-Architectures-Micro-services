import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../config/environment';

export const authInterceptor: HttpInterceptorFn =
  (req, next) => {

    const auth = inject(AuthService);

    if (!req.url.startsWith(environment.apiUrl)) {
      return next(req);
    }

    return from(auth.getToken()).pipe(
      switchMap(token => {

        const authenticatedRequest = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });

        return next(authenticatedRequest);
      })
    );
  };
