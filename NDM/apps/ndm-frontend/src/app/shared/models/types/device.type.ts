import { DeviceStatus } from '../enums/device-status.enum';
import { DeviceType } from '../enums/device-type.enum';

export type Device = {
  id: string;
  name: string;
  ipAddress: string;
  type: DeviceType;
  status: DeviceStatus;
  description: string | null;
  lastActivity: Date;
  error: string | null;
};

export type DeviceResponce = Device;

type NullablePartial<T> = {
  [P in keyof T]?: T[P] | null;
};

export type CreateDeviceType = NullablePartial<Device>;

export type FilterDevice = {
  ip: string[];
  type: DeviceType[];
  status: DeviceStatus[];
  description?: string;
  error?: string;
  date_start?: string;
  date_end?: string;
};

export type ParamTypeDevice = (string | number | boolean | DeviceStatus | DeviceType)[] | string;
