import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { UserStorage } from '../../shared/services/auth/user-storage.service';

export const authGuard: CanActivateFn = (route, state) => {
  const user = inject(UserStorage);
  const router = inject(Router);

  const currentUser = user.currentUser();

  if (currentUser) {
    return true;
  } else {
    router.navigate(['/not-auth:401']);
    return false;
  }
};
