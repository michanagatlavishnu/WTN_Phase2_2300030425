import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const token = authService.getToken();

  const isApiRequest = req.url.startsWith('/api/');
  const isLoginRequest = req.url === '/api/auth/login';

  if (!isApiRequest || isLoginRequest) {
    return next(req);
  }

  const authReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(authReq).pipe(
    catchError(error => {

      if (error.status === 401) {
        authService.logout();
      }

      return throwError(() => error);
    })
  );
};