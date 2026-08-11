import { Injectable } from '@angular/core';
import { IMonitoring } from '../../models/interfaces/monitoring.interface';
import { RoleResponse, StatusResponse } from '../../models/types/monitoring.type';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class MonitoringRequestService implements IMonitoring {
  constructor(private http: HttpClient) {}

  getUsersRoles(): Observable<RoleResponse[]> {
    return this.http.get<RoleResponse[]>('/api/users/roles');
  }
  getDevicesStatus(): Observable<StatusResponse[]> {
    return this.http.get<StatusResponse[]>('/api/devices/status');
  }
}
