import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { IDeviseRepository } from '../../models/interfaces/device-repository.interface';
import {
  DeviceResponce,
  Device,
  CreateDeviceType,
  FilterDevice,
  ParamTypeDevice,
} from '../../models/types/device.type';
import { DevicesListService } from './devices-list.service';
import { DeviceStatus } from '../../models/enums/device-status.enum';
import { DeviceType } from '../../models/enums/device-type.enum';

@Injectable()
export class DevicesRepositoryService implements IDeviseRepository {
  private devicesList = inject(DevicesListService);

  constructor(private http: HttpClient) {}

  getDevices(): Observable<DeviceResponce[]> {
    return this.http.get<DeviceResponce[]>('/api/devices/').pipe(
      tap((response: DeviceResponce[]) => {
        this.devicesList.setDevicesList(response);
      }),
    );
  }

  getDevice(deviceId: string): Observable<DeviceResponce> {
    return this.http.get<DeviceResponce>(`/api/devices/${deviceId}`);
  }

  createDevice(device: Device): Observable<void> {
    return this.http.post<void>('/api/devices/register/', device);
  }

  updateDevice(device: CreateDeviceType, id: string): Observable<void> {
    return this.http.post<void>(`/api/devices/update/${id}`, device);
  }

  deleteDevice(deviceId: string): Observable<void> {
    return this.http.delete<void>(`/api/devices/${deviceId}`);
  }

  sortDevice(sortingKeys: string[]): Observable<DeviceResponce[]> {
    return this.http.get<DeviceResponce[]>('/api/devices/', { params: { sort: sortingKeys } }).pipe(
      tap((response: DeviceResponce[]) => {
        this.devicesList.setDevicesList(response);
      }),
    );
  }

  getDevicesOptions(
    search: string,
    sort: string[],
    filter: FilterDevice,
    take: number,
  ): Observable<DeviceResponce[]> {
    let paramsObj: Record<string, ParamTypeDevice | number> = {};
    paramsObj['take'] = take;
    paramsObj['search'] = search;
    paramsObj['sort'] = sort;
    Object.entries(filter).forEach(([key, value]) => {
      paramsObj[key] = value;
    });
    return this.http
      .get<DeviceResponce[]>('/api/devices/', { params: paramsObj })
      .pipe(tap((response: DeviceResponce[]) => this.devicesList.setDevicesList(response)));
  }

  getDevicesOptionsLazy(
    search: string,
    sort: string[],
    filter: FilterDevice,
    take: number,
    skip: number,
  ): Observable<DeviceResponce[]> {
    let paramsObj: Record<string, ParamTypeDevice | number> = {};
    paramsObj['take'] = take;
    paramsObj['skip'] = skip;
    paramsObj['search'] = search;
    paramsObj['sort'] = sort;
    Object.entries(filter).forEach(([key, value]) => {
      paramsObj[key] = value;
    });
    return this.http
      .get<DeviceResponce[]>('/api/devices/', { params: paramsObj })
      .pipe(tap((response: DeviceResponce[]) => this.devicesList.updateDevicesList(response)));
  }

  deviceSimpleSearch(search: string): Observable<Record<string, string>[]> {
    let paramsObj: Record<string, string> = {};
    paramsObj['search'] = search;
    return this.http.get<Record<string, string>[]>('/api/devices/search/', { params: paramsObj });
  }
}
