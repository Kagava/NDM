import { Observable } from 'rxjs';
import { RoleResponse, StatusResponse } from '../types/monitoring.type';

export interface IMonitoring {
  getUsersRoles(): Observable<RoleResponse[]>;
  getDevicesStatus(): Observable<StatusResponse[]>;
}
