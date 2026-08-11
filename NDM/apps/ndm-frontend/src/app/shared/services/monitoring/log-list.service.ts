import { Injectable, signal, WritableSignal } from '@angular/core';
import { LogsResponse } from '../../models/types/logs.type';

@Injectable()
export class LogListService {
  #logsList: WritableSignal<LogsResponse[] | null> = signal<LogsResponse[] | null>(null);

  public readonly logList = this.#logsList.asReadonly();

  public setLogList(data: LogsResponse[]) {
    this.#logsList.set(data);
  }

  public updateLogsList(data: LogsResponse[]) {
    this.#logsList.update((value) => {
      if (value) {
        return [...value, ...data];
      } else {
        return [...data];
      }
    });
  }
}
