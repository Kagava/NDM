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
import { DEVICE_REPOSITORY } from '../../shared/Injection-tokens/device-repository.injection-token';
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
import { TableComponent } from '../../shared/components/table.component/table.component';
import { DevicesListService } from '../../shared/services/devices/devices-list.service';
import {
  DeviceResponce,
  FilterDevice,
  ParamTypeDevice,
} from '../../shared/models/types/device.type';
import { IpFilterComponent } from '../../shared/components/filters/ip-filter.component/ip-filter.component';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { DeviceStatus } from '../../shared/models/enums/device-status.enum';
import { DeviceType } from '../../shared/models/enums/device-type.enum';
import { DiveceTypeFilterComponent } from '../../shared/components/filters/divece-type-filter.component/divece-type-filter.component';
import { DeviceStatusFilterComponent } from '../../shared/components/filters/device-status-filter.component/device-status-filter.component';
import { DeviceDateBeginFilterComponent } from '../../shared/components/filters/device-date-begin-filter.component/device-date-begin-filter.component';
import { DeviceDateEndFilterComponent } from '../../shared/components/filters/device-date-end-filter.component/device-date-end-filter.component';
import { MatAnchor } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { UpdateTableTimeComponent } from '../../shared/components/update-table-time.component/update-table-time.component';
import { NotifacatorComponent } from '../../shared/components/notifacator.component/notifacator.component';
import { NotificationInputType } from '../../shared/models/types/notification.type';
import { HttpErrorResponse } from '@angular/common/http';
import { NotificationHelper } from '../../shared/utils/notification-helper';
@Component({
  selector: 'app-devices.component',
  imports: [
    TableComponent,
    IpFilterComponent,
    DiveceTypeFilterComponent,
    DeviceStatusFilterComponent,
    DeviceDateBeginFilterComponent,
    DeviceDateEndFilterComponent,
    MatAnchor,
    MatInputModule,
    MatAutocompleteModule,
    KeyValuePipe,
    UpdateTableTimeComponent,
    NotifacatorComponent,
  ],
  templateUrl: './devices.component.html',
  styleUrl: './devices.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DevicesComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private devicesRepository = inject(DEVICE_REPOSITORY);
  private devicesList = inject(DevicesListService);
  private notificationHelper = inject(NotificationHelper);

  private searchField = viewChild<ElementRef<HTMLInputElement>>('searchInputField');
  private tableSubject$ = new Subject();
  private tableSubjectLazy$ = new Subject();
  private searchSubject$ = new Subject<string>();

  private skipRecord: number = 0;
  private takeRecord: number = 5;
  private updateIntervalId: number | null = null;
  private searchOptions: string = '';

  protected searchAuto = signal<Record<string, string>[] | null>(null);
  protected notifications = signal<NotificationInputType>({});

  protected sortingOptions: string[] = [];
  protected filterOptions: FilterDevice = {
    ip: [],
    type: [],
    status: [],
  };
  protected devices = this.devicesList.devicesList;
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
            return this.devicesRepository
              .getDevicesOptions(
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
            return this.devicesRepository
              .getDevicesOptionsLazy(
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
          return this.devicesRepository.deviceSimpleSearch(toSearch).pipe(
            catchError((err: HttpErrorResponse) => {
              console.log('ОШИБКА ПРИ поиске устройств', err);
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
    let paramsObj: Record<string, ParamTypeDevice> = {};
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
    this.setFilterStatusOption(params['status']);
    this.setFilterDateBeginOption(params['date_start']);
    this.setFilterDateEndOption(params['date_end']);
    this.setFilterDateDescriptionOption(params['description']);
    this.setFilterDateErrorOption(params['error']);
  }

  private setFilterIpOption(ips: string[] | undefined) {
    const normalizeIps = ips ? (Array.isArray(ips) ? ips : [ips]) : [];
    this.filterOptions.ip = normalizeIps;
  }

  private setFilterTypeOption(types: DeviceType[] | undefined) {
    const normalizeTypes = types ? (Array.isArray(types) ? types : [types]) : [];
    this.filterOptions.type = normalizeTypes;
  }

  private setFilterStatusOption(statuses: DeviceStatus[] | undefined) {
    const normalizeStatuses = statuses ? (Array.isArray(statuses) ? statuses : [statuses]) : [];
    this.filterOptions.status = normalizeStatuses;
  }

  private setFilterDateBeginOption(data_start: string | undefined) {
    const normalizeData = data_start ? data_start : '';
    this.filterOptions.date_start = normalizeData;
  }

  private setFilterDateEndOption(data_end: string | undefined) {
    const normalizeData = data_end ? data_end : '';
    this.filterOptions.date_end = normalizeData;
  }

  private setFilterDateDescriptionOption(desc: string | undefined) {
    const normalizeData = desc ? desc : '';
    this.filterOptions.description = normalizeData;
  }

  private setFilterDateErrorOption(err: string | undefined) {
    const normalizeData = err ? err : '';
    this.filterOptions.error = normalizeData;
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

  private successHandling(succesStr: string) {
    const tempError: NotificationInputType = { notification: succesStr };
    this.notifications.set(tempError);
  }

  protected deleteDevice(deviceId: string) {
    this.devicesRepository
      .deleteDevice(deviceId)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          console.log('ОШИБКА ПРИ Удалении УСТРОЙСТВА', err);
          this.errorHandling(err);
          return EMPTY;
        }),
        concatMap(() => {
          return this.devicesRepository.getDevices().pipe(
            catchError((err: HttpErrorResponse) => {
              console.log('ОШИБКА ПРИ ПОЛУЧЕНИИ УСТРОЙСТВА', err);
              this.errorHandling(err);
              return EMPTY;
            }),
          );
        }),
        tap((response: DeviceResponce[]) => this.devicesList.setDevicesList(response)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.successHandling(`Уделение устройства ${deviceId} прошло успешно`);
      });
  }

  protected devicesSorting(sortingKey: string[]) {
    this.sortingOptions = sortingKey;
    this.transformUrl();
  }

  protected filteringIp(ips: string[]) {
    this.filterOptions.ip = ips;
    this.transformUrl();
  }

  protected filteringType(types: DeviceType[]) {
    this.filterOptions.type = types;
    this.transformUrl();
  }

  protected filteringStatus(statuses: DeviceStatus[]) {
    this.filterOptions.status = statuses;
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

  protected resetFilters() {
    this.filterOptions.ip = [];
    this.filterOptions.type = [];
    this.filterOptions.status = [];
    this.filterOptions.date_end = '';
    this.filterOptions.date_start = '';
    this.filterOptions.description = '';
    this.filterOptions.error = '';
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
