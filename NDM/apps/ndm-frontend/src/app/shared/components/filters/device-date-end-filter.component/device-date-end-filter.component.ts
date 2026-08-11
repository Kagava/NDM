import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';

@Component({
  selector: 'app-device-date-end-filter',
  imports: [MatInputModule, MatDatepickerModule],
  templateUrl: './device-date-end-filter.component.html',
  styleUrl: './device-date-end-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeviceDateEndFilterComponent {
  public outputSelectedDate = output<string>();
  public inputSelectedDate = input<string>();

  protected isFilterOpened = signal<boolean>(false);

  private normalizeDate(date: string) {
    const dateObj = new Date(date);
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const day = dateObj.getDate().toString().padStart(2, '0');
    return `${dateObj.getFullYear()}-${month}-${day}`;
  }

  protected chooseDateEndFilter(date: MatDatepickerInputEvent<any, any>) {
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
