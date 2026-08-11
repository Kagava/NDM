import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpRequest,
  type HttpInterceptorFn,
} from '@angular/common/http';
import { LC_ACCESS_TOKEN } from '../../shared/models/constants/local-storage-constants';
import { BehaviorSubject, catchError, filter, Observable, switchMap, take, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { AuthService } from '../../shared/services/auth/auth.service';
import { RefreshResponse } from '../../shared/models/types/auth-login.type';

export const accessTokenInterseptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  let isRefreshing = false;
  let refreshTokenSubject$ = new BehaviorSubject<null | string>(null);

  function handleRefresh(
    reqest: HttpRequest<unknown>,
    nextt: HttpHandlerFn,
  ): Observable<HttpEvent<unknown>> {
    if (!isRefreshing) {
      isRefreshing = true;
      refreshTokenSubject$.next(null);
      return authService.refresh().pipe(
        switchMap((token: RefreshResponse) => {
          isRefreshing = false;
          refreshTokenSubject$.next(token.access_token);
          return nextt(
            reqest.clone({ setHeaders: { Authorization: `Bearer ${token.access_token}` } }),
          );
        }),
        catchError((err) => {
          isRefreshing = false;
          return throwError(() => err);
        }),
      );
    } else {
      return refreshTokenSubject$.pipe(
        filter((token) => token != null),
        take(1),
        switchMap((token) =>
          next(reqest.clone({ setHeaders: { Authorization: `Bearer ${token}` } })),
        ),
      );
    }
  }

  const accessToken = localStorage.getItem(LC_ACCESS_TOKEN);

  const reqClone = req.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } });

  return next(reqClone).pipe(
    catchError((error) => {
      if (!accessToken) {
        return throwError(() => error);
      }
      if (error instanceof HttpErrorResponse && error.status === 401) {
        return handleRefresh(req, next);
      } else {
        return throwError(() => error);
      }
    }),
  );
};
