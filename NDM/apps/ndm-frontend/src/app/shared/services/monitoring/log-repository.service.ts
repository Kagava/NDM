import { inject, Injectable } from '@angular/core';
import { ILogRepository } from '../../models/interfaces/log-repository.interface';
import { Observable, tap } from 'rxjs';
import { FilterLogs, LogsResponse, ParamTypeLogs } from '../../models/types/logs.type';
import { HttpClient } from '@angular/common/http';
import { OperationType } from '../../models/enums/operations-log.enum';
import { LogListService } from './log-list.service';

@Injectable()
export class LogRepositoryService implements ILogRepository {
  private logList = inject(LogListService);

  constructor(private http: HttpClient) {}

  getLogsOptions(
    search: string,
    sort: string[],
    filter: FilterLogs,
    take: number,
  ): Observable<LogsResponse[]> {
    let paramsObj: Record<string, ParamTypeLogs | number> = {};
    paramsObj['take'] = take;
    paramsObj['search'] = search;
    paramsObj['sort'] = sort;
    Object.entries(filter).forEach(([key, value]) => {
      paramsObj[key] = value;
    });
    return this.http
      .get<LogsResponse[]>('/api/log/', { params: paramsObj })
      .pipe(tap((response: LogsResponse[]) => this.logList.setLogList(response)));
  }

  getLogsOptionsLazy(
    search: string,
    sort: string[],
    filter: FilterLogs,
    take: number,
    skip: number,
  ): Observable<LogsResponse[]> {
    let paramsObj: Record<string, ParamTypeLogs | number> = {};
    paramsObj['take'] = take;
    paramsObj['skip'] = skip;
    paramsObj['search'] = search;
    paramsObj['sort'] = sort;
    Object.entries(filter).forEach(([key, value]) => {
      paramsObj[key] = value;
    });
    return this.http
      .get<LogsResponse[]>('/api/log/', { params: paramsObj })
      .pipe(tap((response: LogsResponse[]) => this.logList.updateLogsList(response)));
  }

  logSimpleSearch(search: string): Observable<Record<string, string>[]> {
    let paramsObj: Record<string, string> = {};
    paramsObj['search'] = search;
    return this.http.get<Record<string, string>[]>('/api/log/search/', { params: paramsObj });
  }
}
