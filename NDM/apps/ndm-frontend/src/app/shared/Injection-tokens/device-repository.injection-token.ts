import { InjectionToken } from '@angular/core';
import { IDeviseRepository } from '../models/interfaces/device-repository.interface';

export const DEVICE_REPOSITORY = new InjectionToken<IDeviseRepository>(
  '[DEVICE_REPOSITORY] : для подключения сервиса девайсов',
);
