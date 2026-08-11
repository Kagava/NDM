import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { OperationType } from '../../../models/enums/operations-log.enum';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-log-type-filter',
  imports: [MatCheckboxModule],
  templateUrl: './log-type-filter.component.html',
  styleUrl: './log-type-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogTypeFilterComponent {
  public outputSelectedTypes = output<OperationType[]>();
  public inputUrlTypes = input<OperationType[]>();

  protected isFilterOpened = signal<boolean>(false);

  private selectTypes = new Set<OperationType>();

  protected logTypes = Object.values(OperationType);

  constructor() {
    effect(() => {
      this.selectTypes = new Set(this.inputUrlTypes());
    });
  }

  protected chooseRoleFiler(role: OperationType) {
    if (this.selectTypes.has(role)) {
      this.selectTypes.delete(role);
    } else {
      this.selectTypes.add(role);
    }
    this.outputSelectedTypes.emit(Array.from(this.selectTypes));
  }

  protected toogleFilter() {
    this.isFilterOpened.update((value) => !value);
  }
}
