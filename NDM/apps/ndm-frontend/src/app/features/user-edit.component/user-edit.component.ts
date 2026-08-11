import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, EMPTY, Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { TitleCasePipe } from '@angular/common';
import { USER_REPOSITORY } from '../../shared/Injection-tokens/user-repository.injection-token';
import { UserRole } from '../../shared/models/enums/user-role.enum';
import { UserCreate, UserResponse } from '../../shared/models/types/user.type';
import { RouteDataOption } from '../../shared/models/enums/route-data-option.enum';
import { passwordValidator } from '../../shared/validators/password.validator';
import { FormErrorHandlerPipe } from '../../shared/pipes/form-error-handler.pipe';
import { NotifacatorComponent } from '../../shared/components/notifacator.component/notifacator.component';
import { NotificationInputType } from '../../shared/models/types/notification.type';
import { HttpErrorResponse } from '@angular/common/http';
import { NotificationHelper } from '../../shared/utils/notification-helper';
import { DialogComponent } from '../../shared/components/dialog.component/dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-user-edit',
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
  templateUrl: './user-edit.component.html',
  styleUrl: './user-edit.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserEditComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private formBuider = inject(NonNullableFormBuilder);
  private usersRepository = inject(USER_REPOSITORY);
  private notificationHelper = inject(NotificationHelper);
  private readonly dialog = inject(MatDialog);

  private routeData = this.route.snapshot.data as { action: string };
  private routeParams = this.route.snapshot.params as { id: string };
  private canDeactivateFlag = false;

  protected form = this.formBuider.group({
    login: ['', [Validators.required, Validators.minLength(6)]],
    email: ['', [Validators.required, Validators.email, Validators.minLength(6)]],
    password: ['', [Validators.minLength(6)]],
    role: [UserRole.VIEWER, Validators.required],
  });
  protected formTitle: string = '';
  protected formSubbmitButton: string = '';
  protected userRoles: UserRole[] = [UserRole.ADMIN, UserRole.OPER, UserRole.VIEWER];
  protected notifications = signal<NotificationInputType>({});
  protected isRequesting = signal<boolean>(false);

  constructor() {}

  ngOnInit() {
    switch (this.routeData.action) {
      case RouteDataOption.CREATE:
        this.addValidators();
        this.formSubbmitButton = 'Добавить';
        this.formTitle = 'Добавить пользователя';
        break;
      case RouteDataOption.EDIT:
        this.formSubbmitButton = 'Изменить';
        this.formTitle = 'Изменить пользователя';
        this.usersRepository
          .getUser(this.routeParams.id)
          .pipe(
            catchError((err: HttpErrorResponse) => {
              console.log('ОШИБКА ПРИ ЗАПРОСЕ ОДНОГО ПОЛЬЗОВАТЕЛЯ');
              this.errorHandling(err);
              return EMPTY;
            }),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe((response: UserResponse) => {
            this.form.patchValue(response);
          });
        break;
      default:
        break;
    }
  }

  private addValidators() {
    const passwordControl = this.form.get('password');
    passwordControl?.addValidators([Validators.required, passwordValidator()]);
    passwordControl?.updateValueAndValidity();
  }

  private createUser() {
    this.isRequesting.set(true);
    const formValue = this.form.getRawValue();
    this.usersRepository
      .createUser(formValue)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          setTimeout(() => this.isRequesting.set(false), 2000);
          console.log('ОШИБКА ПРИ ДОБАВЛЕНИИ ПОЛЬЗОВАТЕЛЯ', err);
          this.errorHandling(err);
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.canDeactivateFlag = true;
        setTimeout(() => this.isRequesting.set(false), 2000);
        this.successHandling(`Вы успешно добавили пользователя ${formValue.login}`);
        setTimeout(() => this.router.navigate(['/users']), 2000);
      });
  }

  private updateUser() {
    this.isRequesting.set(true);
    const formValue = this.form.getRawValue() as Partial<UserCreate>;
    if (!formValue.password) {
      delete formValue.password;
    }
    this.usersRepository
      .updateUser(formValue, this.routeParams.id)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          setTimeout(() => this.isRequesting.set(false), 2000);
          console.log('ОШИБКА ПРИ ИЗМЕНЕНИИ ПОЛЬЗОВАТЕЛЯ', err);
          this.errorHandling(err);
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.canDeactivateFlag = true;
        setTimeout(() => this.isRequesting.set(false), 2000);
        this.successHandling(`Вы успешно обновили пользователя ${formValue.login}`);
        setTimeout(() => this.router.navigate(['/users']), 2000);
      });
  }

  private errorHandling(err: HttpErrorResponse) {
    const tempError = this.notificationHelper.errorHttp(err);
    if (err.status === 401) {
      this.canDeactivateFlag = true;
      setTimeout(() => this.router.navigate(['/auth']), 2000);
    }
    this.notifications.set(tempError);
  }

  private successHandling(succesStr: string) {
    const tempError: NotificationInputType = { notification: succesStr };
    this.notifications.set(tempError);
  }

  protected usersAction() {
    if (this.routeData.action === RouteDataOption.CREATE) {
      this.createUser();
    } else {
      this.updateUser();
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
