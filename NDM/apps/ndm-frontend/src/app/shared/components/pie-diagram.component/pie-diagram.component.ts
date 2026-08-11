import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  signal,
  ViewChild,
} from '@angular/core';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { ChartConfiguration, ChartType, ChartData } from 'chart.js';

@Component({
  selector: 'app-pie-diagram',
  imports: [BaseChartDirective],
  providers: [provideCharts(withDefaultRegisterables())],
  templateUrl: './pie-diagram.component.html',
  styleUrl: './pie-diagram.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PieDiagramComponent {
  @ViewChild(BaseChartDirective) chart?: BaseChartDirective;

  public inputData = input<PieDataType[] | null | undefined>([]);

  public pieChartLabels = signal<string[]>([]);

  constructor() {
    effect(() => {
      const pieData = this.inputData();
      let label: string[] = [];
      let data: number[] = [];
      let color: string[] = [];
      if (pieData) {
        data = pieData.map((item) => {
          color.push(getRandomHex());
          return item.count;
        });
        label = pieData.map((item) => item.role ?? item.status ?? 'NULL');
      }
      this.updateChartData(data, label, color, color);
    });
  }

  public pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
    },
  };

  public pieChartData = signal<ChartData<'pie'>>({
    labels: [],
    datasets: [],
  });

  public pieChartType: ChartType = 'pie';
  public pieChartLegend = true;

  public updateChartData(
    newData: number[],
    newLabels: string[],
    backColor: string[],
    backColorHover: string[],
  ) {
    this.pieChartData.set({
      labels: newLabels,
      datasets: [
        { data: newData, backgroundColor: backColor, hoverBackgroundColor: backColorHover },
      ],
    });

    if (newLabels) {
      this.pieChartLabels.set(newLabels);
    }

    this.chart?.update();
  }
}

type PieDataType = {
  role?: string;
  status?: string;
  count: number;
};

const getRandomHex = () =>
  `#${Math.floor(Math.random() * 16777215)
    .toString(16)
    .padStart(6, '0')}`;
