import { IsEnum, IsIP, IsNotEmpty, IsString } from 'class-validator';
import { DeviceStatus } from '../enums/devices-status.enum';
import { DeviceType } from '../enums/device-type.enum';

export class DeviceCreateDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsIP()
  @IsNotEmpty()
  ipAddress!: string;

  @IsEnum(DeviceType)
  type!: DeviceType;

  @IsEnum(DeviceStatus)
  status!: DeviceStatus;

  @IsString()
  description?: string;

  @IsString()
  error?: string;
}
