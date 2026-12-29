import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth';

export const jwtInterceptor: HttpInterceptorFn =
  (req, next) => {

    const authService = inject(AuthService);

    const isApiRequest = req.url.startsWith(
      'http://localhost:8080/api/'
    );

    const isLogin = req.url ===
      'http://localhost:8080/api/auth/login';

    if (!isApiRequest || isLogin) {
      return next(req);
    }

    const token = authService.getToken();

    const authReq = token
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      : req;

    return next(authReq).pipe(
      catchError((error: HttpErrorResponse) => {

        if (error.status === 401) {
          authService.logout();
        }

        return throwError(() => error);
      })
    );
  };