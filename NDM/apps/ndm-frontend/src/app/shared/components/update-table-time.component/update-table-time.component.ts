import { ChangeDetectionStrategy, Component, effect, input, OnInit, output } from '@angular/core';
import { MatButtonToggleChange, MatButtonToggleModule } from '@angular/material/button-toggle';
@Component({
  selector: 'app-update-table-time',
  imports: [MatButtonToggleModule],
  templateUrl: './update-table-time.component.html',
  styleUrl: './update-table-time.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdateTableTimeComponent implements OnInit {
  public outputPeriodTime = output<number>();
  public inpputPeriodArray = input<number[]>();
  public inputDefaultChecked = input<boolean>();

  protected periodUpdate: number[] = [];

  ngOnInit(): void {
    for (let i = 0; i < 6; i++) {
      this.periodUpdate.push(i * 5);
    }
  }

  protected changePeriod(period: MatButtonToggleChange) {
    this.outputPeriodTime.emit(period.value);
  }
}
