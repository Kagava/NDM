import { Injectable, signal, WritableSignal } from '@angular/core';
import { UserResponse } from '../../models/types/user.type';

@Injectable()
export class UsersListService {
  #usersList: WritableSignal<UserResponse[] | null> = signal<UserResponse[] | null>(null);

  public readonly usersList = this.#usersList.asReadonly();

  public setCurrentUsersList(data: UserResponse[]) {
    this.#usersList.set(data);
  }
  public updateCurrentUsersList(data: UserResponse[]) {
    this.#usersList.update((value) => {
      if (value) {
        return [...value, ...data];
      } else {
        return [...data];
      }
    });
  }
}
