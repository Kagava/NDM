import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatAnchor, MatIconButton } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-refresh-button',
  imports: [MatAnchor, MatIconModule],
  templateUrl: './refresh-button.component.html',
  styleUrl: './refresh-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RefreshButtonComponent {}
