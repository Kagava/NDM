import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AuthFormComponent } from './components/auth-form.component/auth-form.component';
import { Router } from '@angular/router';
import { NotifacatorComponent } from '../../shared/components/notifacator.component/notifacator.component';
import { NotificationInputType } from '../../shared/models/types/notification.type';
import { HttpErrorResponse } from '@angular/common/http';
@Component({
  selector: 'app-auth-page.component',
  imports: [AuthFormComponent, NotifacatorComponent],
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthPageComponent {
  private router = inject(Router);

  protected loginError = signal<NotificationInputType>({});

  protected loginHandlig(isLogin: boolean) {
    if (isLogin) {
      this.router.navigate(['/monitoring']);
    }
  }

  protected errorHandling(error: HttpErrorResponse) {
    const tempError: NotificationInputType = {
      notification: error.error.message,
      code: error.status.toString(),
    };
    this.loginError.set(tempError);
  }
}
