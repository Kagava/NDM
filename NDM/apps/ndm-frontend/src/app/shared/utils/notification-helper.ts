import { HttpErrorResponse } from '@angular/common/http';
import { NotificationInputType } from '../models/types/notification.type';

export class NotificationHelper {
  public errorHttp(err: HttpErrorResponse): NotificationInputType {
    switch (err.status) {
      case 401:
        return { code: err.status.toString(), notification: 'Ошибка авторизации' };
      case 403:
        return {
          code: err.status.toString(),
          notification: 'Ваших прав не достаточно для операции этого уровня',
        };
      case 500:
        return { code: err.status.toString(), notification: 'Непредвиденная ошибка на сервере' };
      case 504:
        return { code: err.status.toString(), notification: 'Нет доступа к серверу' };
      default:
        console.log(err.status);
        return { code: err.status.toString(), notification: err.error.message ?? err.error };
    }
  }

  public accessError(code: string) {
    switch (code) {
      case '401':
        return { code: code, notification: 'Вы не авторизованы, переход на страницу автризации' };
      case '403':
        return {
          code: code,
          notification: 'Ваших прав не достаточно для операции этого уровня',
        };
      default:
        console.log(code);
        return { code: code, notification: 'UNKNOWN' };
    }
  }
}
