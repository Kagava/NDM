import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, UrlSegment } from '@angular/router';
import { NotifacatorComponent } from '../../shared/components/notifacator.component/notifacator.component';
import { NotificationInputType } from '../../shared/models/types/notification.type';
import { map, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotificationHelper } from '../../shared/utils/notification-helper';
import { Location } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
@Component({
  selector: 'app-not-found',
  imports: [NotifacatorComponent, MatProgressSpinnerModule],
  templateUrl: './not-found.comonent.html',
  styleUrl: './not-found.comonent.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComonent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private notificationHelper = inject(NotificationHelper);

  protected notifications = signal<NotificationInputType>({});

  constructor(private location: Location) {}

  ngOnInit(): void {
    this.route.url
      .pipe(
        map((data: UrlSegment[]) => data[0].path),
        tap((path: string) => {
          this.notifications.set(this.notificationHelper.accessError(path.split(':')[1]));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.redirect());
  }

  private redirect() {
    if (this.notifications().code === '401') {
      setTimeout(() => this.router.navigate(['/auth']), 5000);
    } else {
      setTimeout(() => this.location.back(), 5000);
    }
  }
}
