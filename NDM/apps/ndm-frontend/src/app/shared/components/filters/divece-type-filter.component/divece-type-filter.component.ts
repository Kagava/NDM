import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { DeviceType } from '../../../models/enums/device-type.enum';

@Component({
  selector: 'app-divece-type-filter',
  imports: [MatCheckboxModule],
  templateUrl: './divece-type-filter.component.html',
  styleUrl: './divece-type-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiveceTypeFilterComponent {
  public inputSelectedTypes = input<DeviceType[]>();
  public outputSelectedTypes = output<DeviceType[]>();

  protected isFilterOpened = signal<boolean>(false);

  protected deviceTypeList = Object.values(DeviceType);
  private selectedTypes = new Set<DeviceType>();

  constructor() {
    effect(() => (this.selectedTypes = new Set(this.inputSelectedTypes())));
  }

  protected chooseTypeFilter(type: DeviceType) {
    if (this.selectedTypes.has(type)) {
      this.selectedTypes.delete(type);
    } else {
      this.selectedTypes.add(type);
    }
    this.outputSelectedTypes.emit(Array.from(this.selectedTypes));
  }

  protected toogleFilter() {
    this.isFilterOpened.update((value) => !value);
  }
}
