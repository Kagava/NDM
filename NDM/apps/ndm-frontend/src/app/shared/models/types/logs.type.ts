import { OperationType } from '../enums/operations-log.enum';

export type Logs = {
  id: string;
  name: string;
  ipAddress: string;
  type: OperationType;
  description?: string;
};

export type LogsResponse = Logs;

export type FilterLogs = {
  ip: string[];
  type: OperationType[];
  date_start?: string;
  date_end?: string;
};

export type ParamTypeLogs = (string | number | boolean | OperationType)[] | string;
