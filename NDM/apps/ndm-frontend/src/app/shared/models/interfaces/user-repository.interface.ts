import { Observable } from 'rxjs';
import { FilterUser, UserCreate, UserResponse } from '../types/user.type';

export interface IUserRepository {
  getUsers(): Observable<UserResponse[]>;
  getUser(id: string): Observable<UserResponse>;
  createUser(user: UserCreate): Observable<void>;
  updateUser(user: Partial<UserCreate>, id: string): Observable<void>;
  deleteUser(userId: string): Observable<void>;
  sortUsers(sortingKeys: string[]): Observable<UserResponse[]>;
  getUsersOptions(
    search: string,
    sort: string[],
    filter: FilterUser,
    take?: number,
  ): Observable<UserResponse[]>;
  getUsersOptionsLazy(
    search: string,
    sort: string[],
    filter: FilterUser,
    take?: number,
    skip?: number,
  ): Observable<UserResponse[]>;
  userSimpleSearch(search: string): Observable<Record<string, string>[]>;
}
