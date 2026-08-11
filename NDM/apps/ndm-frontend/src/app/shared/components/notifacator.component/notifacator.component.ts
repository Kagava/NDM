import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
  Signal,
} from '@angular/core';
import { NotificationInputType } from '../../models/types/notification.type';
import { NotificationShadowDirective } from '../../directives/notification-shadow.directive';

@Component({
  selector: 'app-notifacator',
  imports: [NotificationShadowDirective],
  templateUrl: './notifacator.component.html',
  styleUrl: './notifacator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotifacatorComponent {
  public inputData = input<NotificationInputType>();

  protected isVisible = signal<boolean>(false);

  private timeuotId: number | null = null;

  constructor() {
    effect(() => {
      const data = this.inputData();
      if (data && Object.keys(data).length !== 0) {
        if (this.timeuotId !== null) {
          clearTimeout(this.timeuotId);
        }
        this.isVisible.set(true);
        this.timeuotId = setTimeout(() => {
          this.isVisible.set(false);
          this.timeuotId = null;
        }, 3000);
      }
    });
  }
}
