import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  inject,
  Renderer2,
  signal,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RoleShowDirective } from '../../directives/role-show.directive';
import { MatAnchor } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Location } from '@angular/common';
@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, RoleShowDirective, MatAnchor, MatIcon],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);
  private authService = inject(AuthService);
  private document = inject(DOCUMENT);

  constructor(
    protected location: Location,
    private renderer: Renderer2,
  ) {}

  protected isOpen = signal<boolean>(false);

  protected logout() {
    this.authService
      .logout()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.router.navigate(['/auth']);
      });
  }

  protected goBack() {
    this.location.back();
  }

  protected toogleBurgerNavigation() {
    this.isOpen.update((value) => !value);

    if (this.isOpen()) {
      this.renderer.addClass(this.document.body, 'no-scroll');
    } else {
      this.renderer.removeClass(this.document.body, 'no-scroll');
    }
  }
}
