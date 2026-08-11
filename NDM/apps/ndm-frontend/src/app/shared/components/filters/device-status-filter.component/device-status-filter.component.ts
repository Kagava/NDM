import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { DeviceStatus } from '../../../models/enums/device-status.enum';

@Component({
  selector: 'app-device-status-filter',
  imports: [MatCheckboxModule],
  templateUrl: './device-status-filter.component.html',
  styleUrl: './device-status-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceStatusFilterComponent {
  public inputSelectedTypes = input<DeviceStatus[]>();
  public outputSelectedTypes = output<DeviceStatus[]>();

  protected isFilterOpened = signal<boolean>(false);

  private selectedStatuses = new Set<DeviceStatus>();

  protected deviceStatusesList = Object.values(DeviceStatus);

  constructor() {
    effect(() => {
      this.selectedStatuses = new Set(this.inputSelectedTypes());
    });
  }

  protected chooseStatusFilter(status: DeviceStatus) {
    if (this.selectedStatuses.has(status)) {
      this.selectedStatuses.delete(status);
    } else {
      this.selectedStatuses.add(status);
    }
    this.outputSelectedTypes.emit(Array.from(this.selectedStatuses));
  }

  protected toogleFilter() {
    this.isFilterOpened.update((value) => !value);
  }
}
