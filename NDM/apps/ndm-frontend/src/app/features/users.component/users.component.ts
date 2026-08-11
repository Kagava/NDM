import {
  AfterViewChecked,
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { UsersListService } from '../../shared/services/users/users-list.service';
import {
  catchError,
  concatMap,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  map,
  merge,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { KeyValuePipe } from '@angular/common';
import { USER_REPOSITORY } from '../../shared/Injection-tokens/user-repository.injection-token';
import { TableComponent } from '../../shared/components/table.component/table.component';
import { FilterUser, ParamTypeUser, UserResponse } from '../../shared/models/types/user.type';
import { UserRoleFilterComponent } from '../../shared/components/filters/user-role-filter.component/user-role-filter.component';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { UserFilterDomainComponent } from '../../shared/components/filters/user-filter-domain.component/user-filter-domain.component';
import { MatAnchor } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { UpdateTableTimeComponent } from '../../shared/components/update-table-time.component/update-table-time.component';
import { NotifacatorComponent } from '../../shared/components/notifacator.component/notifacator.component';
import { NotificationInputType } from '../../shared/models/types/notification.type';
import { HttpErrorResponse } from '@angular/common/http';
import { NotificationHelper } from '../../shared/utils/notification-helper';

@Component({
  selector: 'app-users.component',
  imports: [
    TableComponent,
    UserRoleFilterComponent,
    UserFilterDomainComponent,
    MatAnchor,
    MatInputModule,
    MatAutocompleteModule,
    KeyValuePipe,
    UpdateTableTimeComponent,
    NotifacatorComponent,
  ],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private usersRepository = inject(USER_REPOSITORY);
  private usersList = inject(UsersListService);
  private notificationHelper = inject(NotificationHelper);

  private searchField = viewChild<ElementRef<HTMLInputElement>>('searchInputField');

  private tableSubject$ = new Subject();
  private tableSubjectLazy$ = new Subject();
  private searchSubject$ = new Subject<string>();

  private skipRecord: number = 0;
  private takeRecord: number = 5;
  private updateIntervalId: number | null = null;
  private searchOptions: string = '';

  protected sortingOptions: string[] = [];
  protected filterOptions: FilterUser = { domain: [], role: [] };
  protected users = this.usersList.usersList;
  protected searchAuto = signal<Record<string, string>[] | null>(null);
  protected notifications = signal<NotificationInputType>({});
  protected periodArray: number[] = [5, 15, 30];

  public defaultPeriod: boolean = true;

  ngOnInit(): void {
    merge(
      this.tableSubject$.pipe(
        debounceTime(400),
        map(() => ({ type: 'refresh' as const })),
      ),
      this.tableSubjectLazy$.pipe(map(() => ({ type: 'lazy' as const }))),
    )
      .pipe(
        switchMap((action) => {
          if (action.type === 'refresh') {
            return this.usersRepository
              .getUsersOptions(
                this.searchOptions,
                this.sortingOptions,
                this.filterOptions,
                this.takeRecord + this.skipRecord * this.takeRecord,
              )
              .pipe(
                map((data) => ({ type: 'refresh', data })),
                catchError((err: HttpErrorResponse) => {
                  this.errorHandling(err);
                  return EMPTY;
                }),
              );
          } else {
            return this.usersRepository
              .getUsersOptionsLazy(
                this.searchOptions,
                this.sortingOptions,
                this.filterOptions,
                this.takeRecord,
                this.skipRecord * this.takeRecord,
              )
              .pipe(
                map((data) => ({ type: 'lazy', data })),
                catchError((err: HttpErrorResponse) => {
                  this.errorHandling(err);
                  return EMPTY;
                }),
              );
          }
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        if (response.type === 'lazy') {
          if (response.data.length === 0) {
            this.skipRecord -= 1;
          }
        }
      });

    this.route.queryParams.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params: Params) => {
      this.setSearchOptionFromParams(params);
      this.setFilterOptionFromParams(params);
      this.setSortingOptionFromParams(params);
      this.tableSubject$.next(null);
    });

    this.searchSubject$
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        concatMap((toSearch: string) => {
          return this.usersRepository.userSimpleSearch(toSearch).pipe(
            catchError((err: HttpErrorResponse) => {
              this.errorHandling(err);
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response: Record<string, string>[]) => this.searchAuto.set(response));
  }

  private setFilterOptionFromParams(params: Params) {
    const paramRole = params['role'];
    const paramDomen = params['domain'];
    const normalizeRole = paramRole ? (Array.isArray(paramRole) ? paramRole : [paramRole]) : [];
    const normalizeDomen = paramDomen
      ? Array.isArray(paramDomen)
        ? paramDomen
        : [paramDomen]
      : [];
    this.filterOptions.domain = normalizeDomen;
    this.filterOptions.role = normalizeRole;
  }

  private setSortingOptionFromParams(params: Params) {
    const paramSort = params['sort'];
    this.sortingOptions = paramSort ? (Array.isArray(paramSort) ? paramSort : [paramSort]) : [];
  }

  private setSearchOptionFromParams(params: Params) {
    const paramSearch = params['search'];
    this.searchOptions = paramSearch ? paramSearch : '';
  }

  private transformUrl() {
    let paramsObj: Record<string, ParamTypeUser> = {};
    paramsObj['sort'] = this.sortingOptions;
    paramsObj['search'] = this.searchOptions;
    Object.entries(this.filterOptions).forEach(([key, value]) => {
      paramsObj[key] = value;
    });
    this.router.navigate([], { relativeTo: this.route, queryParams: paramsObj });
  }

  private clearAutoUpdateInterval() {
    const tempUpdateIntervalId = this.updateIntervalId;
    if (tempUpdateIntervalId) {
      clearInterval(tempUpdateIntervalId);
    }
  }

  private errorHandling(error: HttpErrorResponse) {
    const tempError: NotificationInputType = this.notificationHelper.errorHttp(error);
    if (error.status === 401) {
      setTimeout(() => this.router.navigate(['/auth']), 2000);
    }
    this.notifications.set(tempError);
  }

  private successHandling(succesStr: string) {
    const tempError: NotificationInputType = { notification: succesStr };
    this.notifications.set(tempError);
  }

  protected deleteUser(userId: string) {
    this.usersRepository
      .deleteUser(userId)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          this.errorHandling(err);
          return EMPTY;
        }),
        concatMap(() => {
          return this.usersRepository.getUsers().pipe(
            catchError((err: HttpErrorResponse) => {
              this.errorHandling(err);
              return EMPTY;
            }),
          );
        }),
        tap((response: UserResponse[]) => this.usersList.setCurrentUsersList(response)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.successHandling(`Пользователь${userId} успешно удалён`);
      });
  }

  protected userSorting(sortingKeys: string[]) {
    this.sortingOptions = sortingKeys;
    this.transformUrl();
  }

  protected filteringRole(roles: string[]) {
    this.filterOptions.role = [...roles];
    this.transformUrl();
  }

  protected filteringDomain(domains: string[]) {
    this.filterOptions.domain = [...domains];
    this.transformUrl();
  }

  protected resetFilters() {
    this.filterOptions.domain = [];

    this.filterOptions.role = [];
    this.transformUrl();
  }
  protected searchInput() {
    this.searchSubject$.next(this.searchField()?.nativeElement.value || '');
  }

  protected searchReqest(search: string) {
    this.searchOptions = search;
    this.transformUrl();
  }

  protected straightSearchRequest() {
    this.searchOptions = this.searchField()?.nativeElement.value || '';
    this.searchAuto.set(null);
    this.transformUrl();
  }

  protected resetSearch() {
    this.searchOptions = '';
    this.searchAuto.set(null);
    const searchField = this.searchField();
    if (searchField) {
      searchField.nativeElement.value = '';
    }
    this.transformUrl();
  }

  protected changeAutoUpdate(periodSecond: number) {
    this.defaultPeriod = false;
    this.clearAutoUpdateInterval();
    if (periodSecond != -1) {
      this.updateIntervalId = setInterval(() => this.tableSubject$.next(null), periodSecond);
    }
  }

  protected lazyLoading() {
    this.defaultPeriod = true;
    this.clearAutoUpdateInterval();
    this.skipRecord += 1;
    this.tableSubjectLazy$.next(null);
  }
}
