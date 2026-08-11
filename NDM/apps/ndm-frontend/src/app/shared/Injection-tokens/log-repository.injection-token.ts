import { InjectionToken } from '@angular/core';
import { ILogRepository } from '../models/interfaces/log-repository.interface';

export const LOG_REPOSITORY = new InjectionToken<ILogRepository>(
  '[LOG_REPOSITORY] : для подключения сервиса для работы с логами',
);
