import { Route } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
import { authGuard } from './core/guards/auth.guard';
import { leaveFormGuard } from './core/guards/leave-form.guard-guard';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: '/auth',
  },
  {
    path: 'auth',
    loadComponent: () =>
      import('./features/auth-page.component/auth-page.component').then((c) => c.AuthPageComponent),
    title: 'Вход',
  },
  {
    path: '',
    loadComponent: () =>
      import('./shared/components/layout.component/layout.component').then(
        (c) => c.LayoutComponent,
      ),
    children: [
      {
        path: 'devices',
        loadComponent: () =>
          import('./features/devices.component/devices.component').then((c) => c.DevicesComponent),
        title: 'Устройства',
        canActivate: [authGuard, roleGuard],
        data: {
          roles: ['admin', 'operator'],
        },
      },
      {
        path: 'devices/add',
        loadComponent: () =>
          import('./features/device-edit.component/device-edit.component').then(
            (c) => c.DeviceEditComponent,
          ),
        title: 'Добавить устройство',
        canActivate: [authGuard, roleGuard],
        canDeactivate: [leaveFormGuard],
        data: {
          roles: ['admin', 'operator'],
          action: 'create',
        },
      },
      {
        path: 'devices/:id',
        loadComponent: () =>
          import('./features/device-edit.component/device-edit.component').then(
            (c) => c.DeviceEditComponent,
          ),
        title: 'Редактировать устройство',
        canActivate: [authGuard, roleGuard],
        canDeactivate: [leaveFormGuard],
        data: {
          roles: ['admin', 'operator'],
          action: 'edit',
        },
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/users.component/users.component').then((c) => c.UsersComponent),
        title: 'Устройства',
        canActivate: [authGuard, roleGuard],
        data: {
          roles: ['admin'],
        },
      },
      {
        path: 'users/add',
        loadComponent: () =>
          import('./features/user-edit.component/user-edit.component').then(
            (c) => c.UserEditComponent,
          ),
        title: 'Добавить пользователя',
        canActivate: [authGuard, roleGuard],
        canDeactivate: [leaveFormGuard],
        data: {
          roles: ['admin'],
          action: 'create',
        },
      },
      {
        path: 'users/:id',
        loadComponent: () =>
          import('./features/user-edit.component/user-edit.component').then(
            (c) => c.UserEditComponent,
          ),
        title: 'Редактировать пользователя',
        canActivate: [authGuard, roleGuard],
        canDeactivate: [leaveFormGuard],
        data: {
          roles: ['admin'],
          action: 'edit',
        },
      },
      {
        path: 'monitoring',
        loadComponent: () =>
          import('./features/monitoring.component/monitoring.component').then(
            (c) => c.MonitoringComponent,
          ),
        title: 'Мониторинг',
        canActivate: [authGuard],
      },
      {
        path: 'monitoring/logs',
        loadComponent: () =>
          import('./features/logs-page.component/logs-page.component').then(
            (c) => c.LogsPageComponent,
          ),
        title: 'Логи',
        canActivate: [authGuard],
      },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found.comonent/not-found.comonent').then((c) => c.NotFoundComonent),
  },
];
