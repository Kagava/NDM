import { Injectable, signal, WritableSignal } from '@angular/core';
import { User } from '../../models/types/user.type';

@Injectable({ providedIn: 'root' })
export class UserStorage {
  #currentUser: WritableSignal<User | null> = signal<User | null>(null);

  public readonly currentUser = this.#currentUser.asReadonly();

  public setCurrentUser(data: User | null) {
    this.#currentUser.set(data);
  }
}
