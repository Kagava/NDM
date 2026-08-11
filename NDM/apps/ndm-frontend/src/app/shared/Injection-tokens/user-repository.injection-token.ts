import { InjectionToken } from '@angular/core';
import { IUserRepository } from '../models/interfaces/user-repository.interface';

export const USER_REPOSITORY = new InjectionToken<IUserRepository>(
  '[USER_REPOSITORY: для подключение user repository]',
);
