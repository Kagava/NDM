import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ObjectValuePipe } from '../../pipes/object-value.pipe';
import { ObjectKeysPipe } from '../../pipes/object-keys.pipe';
import { Device } from '../../models/types/device.type';
import { User } from '../../models/types/user.type';
import { ActivatedRoute, Router, UrlSegment } from '@angular/router';
import { ElementInViewDirective } from '../../directives/element-in-view.directive';
import { Logs } from '../../models/types/logs.type';
import { tap } from 'rxjs';
import { AvailableParhDirective } from '../../directives/available-parh.directive';
import { MatDialog } from '@angular/material/dialog';
import { DialogComponent } from '../dialog.component/dialog.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TableHeaderPipeTsPipe } from '../../pipes/table-header.pipe';
import { KeyValuePipe, DatePipe } from '@angular/common';
import { TrHighlightDirective } from '../../directives/tr-highlight.directive';

@Component({
  selector: 'app-table',
  imports: [
    MatIconModule,
    ObjectKeysPipe,
    MatButtonModule,
    ElementInViewDirective,
    AvailableParhDirective,
    TableHeaderPipeTsPipe,
    DatePipe,
    KeyValuePipe,
    TrHighlightDirective,
  ],
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);

  public inputData = input<User[] | Device[] | Logs[] | null>(null);
  public inputSortingKeys = input<string[]>([]);
  public outputDeleteItem = output<string>();
  public outputKeySorting = output<string[]>();
  public outputLazyLoading = output();

  private notAvailabledPath = ['logs'];
  protected keySet: Record<string, string | null> = {};
  protected isAvailablePath = signal<boolean>(false);
  protected dateFields = ['lastActivity', 'date'];

  constructor() {
    effect(() => {
      const tempSortingKeys = this.inputSortingKeys();
      if (tempSortingKeys) {
        tempSortingKeys.forEach((item) => {
          const tempItem = item.split(':');
          this.keySet[`${tempItem[0]}`] = tempItem[1];
        });
      }
    });
  }

  ngOnInit() {
    this.route.url
      .pipe(
        tap((segments: UrlSegment[]) => {
          segments.forEach((segment) => {
            if (this.notAvailabledPath.includes(segment.path)) {
              this.isAvailablePath.set(true);
            }
          });
        }),
      )
      .subscribe();
  }

  protected deleteItem(itemId: string) {
    const dialogRef = this.dialog.open(DialogComponent, { data: { action: 'delete' } });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isConfirmDelete: boolean) => {
        if (isConfirmDelete) {
          this.outputDeleteItem.emit(itemId);
        }
      });
  }

  protected editItem(itemId: string) {
    this.router.navigate([`${itemId}`], {
      relativeTo: this.route,
    });
  }

  protected createItem() {
    this.router.navigate(['add'], { relativeTo: this.route });
  }

  protected keySorting(key: string) {
    if (this.keySet[`${key}`] === undefined) {
      this.keySet[`${key}`] = null;
    }
    const temKeySet = this.keySet[`${key}`];

    if (temKeySet === null) {
      this.keySet[`${key}`] = 'ASC';
    } else if (temKeySet === 'ASC') {
      this.keySet[`${key}`] = 'DESC';
    } else {
      this.keySet[`${key}`] = null;
    }

    const sortArr = Object.entries(this.keySet)
      .map(([key, value]) => {
        return value ? `${key}:${value}` : '';
      })
      .filter((item) => Boolean(item));
    this.outputKeySorting.emit(sortArr);
  }

  protected emitLazyLoad(flagLazyLoad: boolean) {
    if (flagLazyLoad) {
      this.outputLazyLoading.emit();
    }
  }
}
