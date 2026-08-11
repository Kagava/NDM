import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { UserRole } from '../../../models/enums/user-role.enum';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-user-role-filter',
  imports: [MatCheckboxModule, MatInputModule],
  templateUrl: './user-role-filter.component.html',
  styleUrl: './user-role-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserRoleFilterComponent {
  public outputSelectedRoles = output<string[]>();
  public inputUrlRoles = input<string[]>();

  protected isFilterOpened = signal<boolean>(false);

  private selectRoles = new Set<string>();

  protected userRoles = Object.values(UserRole);

  constructor() {
    effect(() => {
      this.selectRoles = new Set(this.inputUrlRoles());
    });
  }

  protected chooseRoleFiler(role: string) {
    if (this.selectRoles.has(role)) {
      this.selectRoles.delete(role);
    } else {
      this.selectRoles.add(role);
    }
    this.outputSelectedRoles.emit(Array.from(this.selectRoles));
  }

  protected toogleFilter() {
    this.isFilterOpened.update((value) => !value);
  }
}
