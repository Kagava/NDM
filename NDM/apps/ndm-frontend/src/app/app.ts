import { Component, OnDestroy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { USER_REPOSITORY } from './shared/Injection-tokens/user-repository.injection-token';
import { UsersRepositoryService } from './shared/services/users/users-repository.service';
import { UsersListService } from './shared/services/users/users-list.service';
import { DevicesListService } from './shared/services/devices/devices-list.service';
import { DEVICE_REPOSITORY } from './shared/Injection-tokens/device-repository.injection-token';
import { DevicesRepositoryService } from './shared/services/devices/devices-repository.service';
import { NotificationHelper } from './shared/utils/notification-helper';
import { LC_ACCESS_TOKEN } from './shared/models/constants/local-storage-constants';

@Component({
  imports: [RouterModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  providers: [
    UsersListService,
    DevicesListService,
    {
      provide: USER_REPOSITORY,
      useClass: UsersRepositoryService,
    },
    {
      provide: DEVICE_REPOSITORY,
      useClass: DevicesRepositoryService,
    },
    NotificationHelper,
  ],
})
export class App implements OnDestroy {
  ngOnDestroy(): void {
    localStorage.removeItem(LC_ACCESS_TOKEN);
  }
  protected title = 'ndm-frontend';
}
