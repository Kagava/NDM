import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { VidgetComponent } from '../../shared/components/vidget.component/vidget.component';
import { MonitoringRequestService } from '../../shared/services/monitoring/monitoring-request.service';
import { catchError, concatMap, debounce, debounceTime, EMPTY, Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RoleResponse, StatusResponse } from '../../shared/models/types/monitoring.type';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-monitoring.component',
  imports: [VidgetComponent, RouterLink],
  templateUrl: './monitoring.component.html',
  styleUrl: './monitoring.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MonitoringRequestService],
})
export class MonitoringComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private monitoringRequest = inject(MonitoringRequestService);

  private userData$ = new Subject();
  private deviceData$ = new Subject();

  protected userRolesCount = signal<RoleResponse[] | null>(null);
  protected deviceStatusCount = signal<StatusResponse[] | null>(null);
  protected deviceStatusVidgetTitle = 'Devices Status';
  protected userRolesVidgetTitle = 'Users Role';

  ngOnInit(): void {
    this.userData$
      .pipe(
        debounceTime(400),
        concatMap(() => {
          return this.monitoringRequest.getUsersRoles();
        }),
        catchError((err) => {
          console.log('ОШИБКА ПРИ ЗАПРОСЕ РОЛЕЙ', err);
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response: RoleResponse[]) => {
        this.userRolesCount.set(response);
      });

    this.deviceData$
      .pipe(
        debounceTime(400),
        concatMap(() => {
          return this.monitoringRequest.getDevicesStatus();
        }),
        catchError((err) => {
          console.log('ОШИБКА ПРИ ЗАПРОСЕ РОЛЕЙ', err);
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response: StatusResponse[]) => {
        this.deviceStatusCount.set(response);
      });

    this.userData$.next(null);
    this.deviceData$.next(null);
  }

  protected refreshDeviceData() {
    this.deviceData$.next(null);
  }

  protected refreshUserData() {
    this.userData$.next(null);
  }
}
