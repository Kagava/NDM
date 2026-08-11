import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RoleResponse, StatusResponse } from '../../models/types/monitoring.type';
import { KeyValuePipe } from '@angular/common';
import { RefreshButtonComponent } from '../buttons/refresh-button.component/refresh-button.component';
import { PieDiagramComponent } from '../pie-diagram.component/pie-diagram.component';
@Component({
  selector: 'app-vidget',
  imports: [RefreshButtonComponent, PieDiagramComponent],
  templateUrl: './vidget.component.html',
  styleUrl: './vidget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VidgetComponent {
  public vidgetHeader = input<string>();
  public vidgetContent = input<RoleResponse[] | StatusResponse[] | null>();
  public outputRefreshData = output();

  protected refreshVidgetData() {
    this.outputRefreshData.emit();
  }
}
