import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { UserStorage } from '../../shared/services/auth/user-storage.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const user = inject(UserStorage);
  const router = inject(Router);

  const userRole = user.currentUser()?.role || '';
  const roles: string[] = route.data['roles'] || [];

  if (roles && roles.includes(userRole)) {
    return true;
  } else {
    router.navigate(['/wrong-role:403']);
    return false;
  }
};
