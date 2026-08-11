import { Observable } from 'rxjs';
import { FilterLogs, LogsResponse } from '../types/logs.type';

export interface ILogRepository {
  getLogsOptions(
    search: string,
    sort: string[],
    filter: FilterLogs,
    take: number,
  ): Observable<LogsResponse[]>;
  getLogsOptionsLazy(
    search: string,
    sort: string[],
    filter: FilterLogs,
    take: number,
    skip: number,
  ): Observable<LogsResponse[]>;
  logSimpleSearch(search: string): Observable<Record<string, string>[]>;
}
