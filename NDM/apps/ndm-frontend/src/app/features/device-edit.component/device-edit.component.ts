import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { DeviceStatus } from '../../shared/models/enums/device-status.enum';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { TitleCasePipe } from '@angular/common';
import { RouteDataOption } from '../../shared/models/enums/route-data-option.enum';
import { DEVICE_REPOSITORY } from '../../shared/Injection-tokens/device-repository.injection-token';
import { catchError, EMPTY, map, Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Device, DeviceResponce } from '../../shared/models/types/device.type';
import { DeviceType } from '../../shared/models/enums/device-type.enum';
import { ipAddressValidator } from '../../shared/validators/ipAddress.validator';
import { FormErrorHandlerPipe } from '../../shared/pipes/form-error-handler.pipe';
import { NotifacatorComponent } from '../../shared/components/notifacator.component/notifacator.component';
import { NotificationInputType } from '../../shared/models/types/notification.type';
import { HttpErrorResponse } from '@angular/common/http';
import { NotificationHelper } from '../../shared/utils/notification-helper';
import { MatDialog } from '@angular/material/dialog';
import { DialogComponent } from '../../shared/components/dialog.component/dialog.component';

@Component({
  selector: 'app-device-edit',
  imports: [
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatSelectModule,
    ReactiveFormsModule,
    TitleCasePipe,
    FormErrorHandlerPipe,
    NotifacatorComponent,
  ],
  templateUrl: './device-edit.component.html',
  styleUrl: './device-edit.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceEditComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private formBuilder = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  private devicesRepository = inject(DEVICE_REPOSITORY);
  private notificationHelper = inject(NotificationHelper);
  private readonly dialog = inject(MatDialog);

  private routeData = this.route.snapshot.data as { action: string };
  private routeParams = this.route.snapshot.params as { id: string };
  private respondFormValue: DeviceResponce | null = null;
  private canDeactivateFlag = false;

  protected form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(4)]],
    ipAddress: ['', [Validators.required, ipAddressValidator()]],
    type: [DeviceType.ROUTER, Validators.required],
    status: [DeviceStatus.ONLINE, Validators.required],
    description: '',
    error: '',
  });

  protected formTitle = '';
  protected formSubmitButton = '';
  protected devicesTypes: DeviceType[] = [
    DeviceType.ACCESS_POINT,
    DeviceType.REPEATER,
    DeviceType.ROUTER,
    DeviceType.SWITCH,
  ];
  protected devicesStatus: DeviceStatus[] = [DeviceStatus.ONLINE, DeviceStatus.OFFLINE];
  protected notifications = signal<NotificationInputType>({});
  protected isRequesting = signal<boolean>(false);

  ngOnInit(): void {
    switch (this.routeData.action) {
      case RouteDataOption.CREATE:
        this.addValidators();
        this.formTitle = 'Добавить устройство';
        this.formSubmitButton = 'Добавить';
        break;
      case RouteDataOption.EDIT:
        this.formTitle = 'Редактировать устройство';
        this.formSubmitButton = 'Редактировать';
        this.devicesRepository
          .getDevice(this.routeParams.id)
          .pipe(
            catchError((err: HttpErrorResponse) => {
              console.log('ОШИБКА ПРИ ПОЛУЧЕНИИ ОДНОГО УСТРОЙСТВА', err);
              this.errorHandling(err);
              return EMPTY;
            }),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((response: DeviceResponce) => {
            this.respondFormValue = response;
            this.form.patchValue(response);
          });
        break;
      default:
        break;
    }
  }

  private addValidators() {}

  private editDevice() {
    this.isRequesting.set(true);
    const formValue = this.form.getRawValue();
    this.devicesRepository
      .updateDevice(formValue, this.routeParams.id)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          setTimeout(() => this.isRequesting.set(false), 2000);
          console.log('ОШИБКА ПРИ РЕДАКТИРОВАНИИ УСТРОЙСТВА', err);
          this.errorHandling(err);
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.canDeactivateFlag = true;
        setTimeout(() => this.isRequesting.set(false), 2000);
        this.successHandling(`Устройство ${formValue.name} успешно изменено`);
        setTimeout(() => this.router.navigate(['/devices']), 2000);
      });
  }

  private createDevice() {
    this.isRequesting.set(true);
    const formValue = this.form.getRawValue() as Device;
    this.devicesRepository
      .createDevice(formValue)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          setTimeout(() => this.isRequesting.set(false), 2000);
          console.log('ОШИБКА ПРИ ДОБАВЛЕНИИ УСТРОЙСТВА', err);
          this.errorHandling(err);
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        setTimeout(() => this.isRequesting.set(false), 2000);
        this.canDeactivateFlag = true;
        this.successHandling(`Устройство ${formValue.name} успешно добавлено`);
        setTimeout(() => this.router.navigate(['/devices']), 2000);
      });
  }

  private errorHandling(error: HttpErrorResponse) {
    const tempError: NotificationInputType = this.notificationHelper.errorHttp(error);
    if (error.status === 401) {
      this.canDeactivateFlag = true;
      setTimeout(() => this.router.navigate(['/auth']), 2000);
    }
    this.notifications.set(tempError);
  }

  private successHandling(succesStr: string) {
    const tempError: NotificationInputType = { notification: succesStr };
    this.notifications.set(tempError);
  }

  protected deviceAction() {
    if (this.routeData.action === RouteDataOption.EDIT) {
      this.editDevice();
    } else {
      this.createDevice();
    }
  }

  protected resetDeviceForm() {
    if (this.respondFormValue === null) {
      this.form.reset();
    } else {
      this.form.patchValue(this.respondFormValue);
    }
  }

  public canDeactivate(): Observable<boolean> | boolean {
    if (this.canDeactivateFlag) {
      return true;
    }
    const dialogRef = this.dialog.open(DialogComponent, { data: { action: 'leave' } });
    return dialogRef.afterClosed();
  }
}
