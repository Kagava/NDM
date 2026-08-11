import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-ip-filter',
  imports: [MatCheckboxModule],
  templateUrl: './ip-filter.component.html',
  styleUrl: './ip-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IpFilterComponent {
  public outputSelectedIp = output<string[]>();
  public inputSelectedIp = input<string[]>();

  protected isOpened = signal<boolean>(false);

  protected selectedIp = new Set<string>();
  protected ips = ['ipv4', 'ipv6'];

  constructor() {
    effect(() => {
      this.selectedIp = new Set(this.inputSelectedIp());
    });
  }

  protected chooseIpFilter(ip: string) {
    if (this.selectedIp.has(ip)) {
      this.selectedIp.delete(ip);
    } else {
      this.selectedIp.add(ip);
    }
    this.outputSelectedIp.emit(Array.from(this.selectedIp));
  }

  protected toogleFilter() {
    this.isOpened.update((value) => !value);
  }
}
