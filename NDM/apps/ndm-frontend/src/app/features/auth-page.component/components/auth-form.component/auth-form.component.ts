import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  output,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { catchError, EMPTY } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../../shared/services/auth/auth.service';
import { AuthLogin } from '../../../../shared/models/types/auth-login.type';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-auth-form',
  imports: [MatInputModule, MatFormFieldModule, MatButtonModule, ReactiveFormsModule],
  templateUrl: './auth-form.component.html',
  styleUrl: './auth-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthFormComponent {
  private authService = inject(AuthService);
  private notNullFormBuilder = inject(NonNullableFormBuilder);
  private destroyRef = inject(DestroyRef);

  protected successLogin = output<boolean>();
  protected errorLogin = output<HttpErrorResponse>();

  protected isLogged = signal<boolean>(false);

  protected form = this.notNullFormBuilder.group({
    login: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected tryLogin(e: Event) {
    this.isLogged.set(true);
    e.preventDefault();
    const formData: AuthLogin = this.form.getRawValue();
    this.authService
      .login(formData)
      .pipe(
        catchError((error: HttpErrorResponse) => {
          this.errorLogin.emit(error);
          setTimeout(() => this.isLogged.set(false), 500);
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        setTimeout(() => this.isLogged.set(false), 500);
        this.successLogin.emit(true);
      });
  }
}
