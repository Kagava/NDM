import { PartialType } from '@nestjs/mapped-types';
import { DeviceCreateDto } from './create-device.dto';
export class UpdateDeviceDto extends PartialType(DeviceCreateDto) {}
