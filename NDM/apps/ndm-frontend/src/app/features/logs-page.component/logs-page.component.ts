import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { KeyValuePipe } from '@angular/common';
import { LOG_REPOSITORY } from '../../shared/Injection-tokens/log-repository.injection-token';
import { LogListService } from '../../shared/services/monitoring/log-list.service';
import { LogRepositoryService } from '../../shared/services/monitoring/log-repository.service';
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
} from 'rxjs';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FilterLogs, ParamTypeLogs } from '../../shared/models/types/logs.type';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OperationType } from '../../shared/models/enums/operations-log.enum';
import { TableComponent } from '../../shared/components/table.component/table.component';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { UpdateTableTimeComponent } from '../../shared/components/update-table-time.component/update-table-time.component';
import { IpFilterComponent } from '../../shared/components/filters/ip-filter.component/ip-filter.component';
import { DeviceDateBeginFilterComponent } from '../../shared/components/filters/device-date-begin-filter.component/device-date-begin-filter.component';
import { DeviceDateEndFilterComponent } from '../../shared/components/filters/device-date-end-filter.component/device-date-end-filter.component';
import { LogTypeFilterComponent } from '../../shared/components/filters/log-type-filter.component/log-type-filter.component';
import { NotifacatorComponent } from '../../shared/components/notifacator.component/notifacator.component';
import { NotificationInputType } from '../../shared/models/types/notification.type';
import { HttpErrorResponse } from '@angular/common/http';
import { NotificationHelper } from '../../shared/utils/notification-helper';

@Component({
  selector: 'app-logs-page',
  imports: [
    TableComponent,
    MatInputModule,
    MatAutocompleteModule,
    KeyValuePipe,
    UpdateTableTimeComponent,
    IpFilterComponent,
    DeviceDateBeginFilterComponent,
    DeviceDateEndFilterComponent,
    LogTypeFilterComponent,
    MatButtonModule,
    NotifacatorComponent,
  ],
  templateUrl: './logs-page.component.html',
  styleUrl: './logs-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [LogListService, { provide: LOG_REPOSITORY, useClass: LogRepositoryService }],
})
export class LogsPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private logList = inject(LogListService);
  private logRepository = inject(LOG_REPOSITORY);
  private notificationHelper = inject(NotificationHelper);

  private searchField = viewChild<ElementRef<HTMLInputElement>>('searchInputField');

  private tableSubject$ = new Subject();
  private tableSubjectLazy$ = new Subject();
  private searchSubject$ = new Subject<string>();

  private skipRecord: number = 0;
  private takeRecord: number = 5;
  private searchOptions: string = '';
  private updateIntervalId: number | null = null;
  protected searchAuto = signal<Record<string, string>[] | null>(null);
  protected notifications = signal<NotificationInputType>({});

  protected sortingOptions: string[] = [];
  protected filterOptions: FilterLogs = {
    ip: [],
    type: [],
  };
  protected periodArray: number[] = [5, 15, 30];
  public defaultPeriod: boolean = true;
  protected logs = this.logList.logList;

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
            return this.logRepository
              .getLogsOptions(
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
            return this.logRepository
              .getLogsOptionsLazy(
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
      this.setFilterOptions(params);
      this.setSortingOptionFromParams(params);
      this.tableSubject$.next(null);
    });

    this.searchSubject$
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        concatMap((toSearch: string) => {
          return this.logRepository.logSimpleSearch(toSearch).pipe(
            catchError((err: HttpErrorResponse) => {
              console.log('ОШИБКА ПРИ ПОИСКЕ ЛОГОВ', err);
              this.errorHandling(err);
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response: Record<string, string>[]) => {
        this.searchAuto.set(response);
      });
  }

  private transformUrl() {
    let paramsObj: Record<string, ParamTypeLogs> = {};
    paramsObj['sort'] = this.sortingOptions;
    paramsObj['search'] = this.searchOptions;
    Object.entries(this.filterOptions).forEach(([key, value]) => {
      if (value !== '') {
        paramsObj[key] = value;
      }
    });
    this.router.navigate([], { relativeTo: this.route, queryParams: paramsObj });
  }

  private setFilterOptions(params: Params) {
    this.setFilterIpOption(params['ip']);
    this.setFilterTypeOption(params['type']);
    this.setFilterDateBeginOption(params['date_start']);
    this.setFilterDateEndOption(params['date_end']);
  }

  private setFilterIpOption(ips: string[] | undefined) {
    const normalizeIps = ips ? (Array.isArray(ips) ? ips : [ips]) : [];
    this.filterOptions.ip = normalizeIps;
  }

  private setFilterTypeOption(types: OperationType[] | undefined) {
    const normalizeTypes = types ? (Array.isArray(types) ? types : [types]) : [];
    this.filterOptions.type = normalizeTypes;
  }

  private setFilterDateBeginOption(data_start: string | undefined) {
    const normalizeData = data_start ? data_start : '';
    this.filterOptions.date_start = normalizeData;
  }

  private setFilterDateEndOption(data_end: string | undefined) {
    const normalizeData = data_end ? data_end : '';
    this.filterOptions.date_end = normalizeData;
  }

  private setSortingOptionFromParams(params: Params) {
    const paramSort = params['sort'];
    this.sortingOptions = paramSort ? (Array.isArray(paramSort) ? paramSort : [paramSort]) : [];
  }

  private setSearchOptionFromParams(params: Params) {
    const paramSearch = params['search'];
    this.searchOptions = paramSearch ? paramSearch : '';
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

  protected logSorting(sortingKeys: string[]) {
    this.sortingOptions = sortingKeys;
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

  protected filteringIp(ips: string[]) {
    this.filterOptions.ip = ips;
    this.transformUrl();
  }

  protected filteringBeginDate(beginDate: string) {
    this.filterOptions.date_start = beginDate;
    this.transformUrl();
  }

  protected filteringEndDate(endDate: string) {
    this.filterOptions.date_end = endDate;
    this.transformUrl();
  }

  protected filteringType(types: OperationType[]) {
    this.filterOptions.type = types;
    this.transformUrl();
  }

  protected resetFilters() {
    this.filterOptions.ip = [];
    this.filterOptions.type = [];
    this.filterOptions.date_end = '';
    this.filterOptions.date_start = '';
    this.transformUrl();
  }
}
