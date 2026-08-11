import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthLogin, RefreshResponse } from '../../models/types/auth-login.type';
import { UserStorage } from './user-storage.service';
import { UserLoginResponse } from '../../models/types/user.type';
import { LC_ACCESS_TOKEN } from '../../models/constants/local-storage-constants';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userStorage = inject(UserStorage);

  constructor(private http: HttpClient) {}

  public login(data: AuthLogin): Observable<UserLoginResponse> {
    return this.http.post<UserLoginResponse>(`/api/auth/login`, data).pipe(
      tap((data: UserLoginResponse) => {
        localStorage.setItem(LC_ACCESS_TOKEN, data.access_token);
        this.userStorage.setCurrentUser(data.user);
      }),
    );
  }

  public logout(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', {}).pipe(
      tap(() => {
        localStorage.removeItem(LC_ACCESS_TOKEN);
        this.userStorage.setCurrentUser(null);
      }),
    );
  }

  public refresh(): Observable<RefreshResponse> {
    return this.http.post<RefreshResponse>('/api/auth/refresh', {}, { withCredentials: true });
  }
}
