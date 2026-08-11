import { Observable } from 'rxjs';
import { CreateDeviceType, Device, DeviceResponce, FilterDevice } from '../types/device.type';

export interface IDeviseRepository {
  getDevices(): Observable<DeviceResponce[]>;
  getDevice(deviceId: string): Observable<DeviceResponce>;
  createDevice(device: Device): Observable<void>;
  updateDevice(device: CreateDeviceType, deviceId: string): Observable<void>;
  deleteDevice(deviceId: string): Observable<void>;
  sortDevice(sortingKeys: string[]): Observable<DeviceResponce[]>;
  getDevicesOptions(
    search: string,
    sort: string[],
    filter: FilterDevice,
    take: number,
  ): Observable<DeviceResponce[]>;
  getDevicesOptionsLazy(
    search: string,
    sort: string[],
    filter: FilterDevice,
    take: number,
    skip: number,
  ): Observable<DeviceResponce[]>;
  deviceSimpleSearch(search: string): Observable<Record<string, string>[]>;
}
