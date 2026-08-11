import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-device-date-begin-filter',
  imports: [MatDatepickerModule, MatInputModule],
  templateUrl: './device-date-begin-filter.component.html',
  styleUrl: './device-date-begin-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceDateBeginFilterComponent {
  public inputSelectedDate = input<string>();
  public outputSelectedDate = output<string>();

  protected isFilterOpened = signal<boolean>(false);

  private normalizeDate(date: string) {
    const dateObj = new Date(date);
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const day = dateObj.getDate().toString().padStart(2, '0');
    return `${dateObj.getFullYear()}-${month}-${day}`;
  }

  protected chooseDateBeginFilter(date: MatDatepickerInputEvent<any, any>) {
    if (date.value) {
      const resultDate = this.normalizeDate(date.value);
      this.outputSelectedDate.emit(resultDate);
    } else {
      this.outputSelectedDate.emit('');
    }
  }

  protected toogleFilter() {
    this.isFilterOpened.update((value) => !value);
  }
}
