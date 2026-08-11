import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-user-filter-domain',
  imports: [MatCheckboxModule],
  templateUrl: './user-filter-domain.component.html',
  styleUrl: './user-filter-domain.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFilterDomainComponent {
  public inputUrlDomains = input<string[]>();
  public outputSelectedDomains = output<string[]>();

  protected isFilterOpened = signal<boolean>(false);

  private selectedDomains = new Set<string>();

  protected domainList: string[] = [
    'mail.ru',
    'yandex.ru',
    'gmail.com',
    'outlook.com',
    'hotmail.com',
    'yahoo.com',
    'rambler.ru',
    'bk.ru',
    'inbox.ru',
    'list.ru',
    'icloud.com',
    'protonmail.com',
  ];

  constructor() {
    effect(() => {
      this.selectedDomains = new Set(this.inputUrlDomains());
    });
  }

  protected chooseDomainFiler(domain: string) {
    if (this.selectedDomains.has(domain)) {
      this.selectedDomains.delete(domain);
    } else {
      this.selectedDomains.add(domain);
    }
    this.outputSelectedDomains.emit(Array.from(this.selectedDomains));
  }

  protected toogleFilter() {
    this.isFilterOpened.update((value) => !value);
  }
}
