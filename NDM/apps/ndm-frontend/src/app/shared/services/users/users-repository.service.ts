import { inject, Injectable } from '@angular/core';
import { UsersListService } from './users-list.service';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FilterUser, ParamTypeUser, UserCreate, UserResponse } from '../../models/types/user.type';
import { Observable, tap } from 'rxjs';
import { IUserRepository } from '../../models/interfaces/user-repository.interface';

@Injectable()
export class UsersRepositoryService implements IUserRepository {
  private usersList = inject(UsersListService);

  constructor(private http: HttpClient) {}

  createUser(user: Required<UserCreate>): Observable<void> {
    return this.http.post<void>('api/users/register/', user);
  }
  updateUser(user: Partial<UserCreate>, id: string): Observable<void> {
    return this.http.post<void>(`/api/users/update/${id}`, user);
  }

  public getUsers(): Observable<UserResponse[]> {
    return this.http
      .get<UserResponse[]>('/api/users/')
      .pipe(tap((response: UserResponse[]) => this.usersList.setCurrentUsersList(response)));
  }

  public getUser(id: string): Observable<UserResponse> {
    return this.http.get<UserResponse>(`/api/users/${id}`);
  }

  public deleteUser(userId: string): Observable<void> {
    return this.http.delete<void>(`/api/users/${userId}`);
  }

  public sortUsers(sortingKeys: string[]): Observable<UserResponse[]> {
    return this.http
      .get<UserResponse[]>('/api/users/', {
        params: { sort: sortingKeys },
      })
      .pipe(
        tap((response: UserResponse[]) => {
          this.usersList.setCurrentUsersList(response);
        }),
      );
  }

  public getUsersOptions(
    search: string,
    sort: string[],
    filter: FilterUser,
    take: number = 0,
  ): Observable<UserResponse[]> {
    let paramsObj: Record<string, ParamTypeUser | number> = {};
    paramsObj['take'] = take;
    paramsObj['search'] = search;
    paramsObj['sort'] = sort;
    Object.entries(filter).forEach(([key, value]) => {
      paramsObj[key] = value;
    });
    return this.http.get<UserResponse[]>('/api/users', { params: paramsObj }).pipe(
      tap((response: UserResponse[]) => {
        this.usersList.setCurrentUsersList(response);
      }),
    );
  }
  public getUsersOptionsLazy(
    search: string,
    sort: string[],
    filter: FilterUser,
    take: number,
    skip: number = 0,
  ): Observable<UserResponse[]> {
    let paramsObj: Record<string, ParamTypeUser | number> = {};
    paramsObj['take'] = take;
    paramsObj['skip'] = skip;
    paramsObj['search'] = search;
    paramsObj['sort'] = sort;
    Object.entries(filter).forEach(([key, value]) => {
      paramsObj[key] = value;
    });
    return this.http.get<UserResponse[]>('/api/users', { params: paramsObj }).pipe(
      tap((response: UserResponse[]) => {
        this.usersList.updateCurrentUsersList(response);
      }),
    );
  }
  userSimpleSearch(search: string): Observable<Record<string, string>[]> {
    let paramsObj: Record<string, string> = {};
    paramsObj['search'] = search;
    return this.http.get<Record<string, string>[]>('/api/users/search/', { params: paramsObj });
  }
}
