import { Injectable, signal, WritableSignal } from '@angular/core';
import { Device } from '../../models/types/device.type';

@Injectable()
export class DevicesListService {
  #devicesList: WritableSignal<Device[] | null> = signal<Device[] | null>(null);

  public readonly devicesList = this.#devicesList.asReadonly();

  public setDevicesList(data: Device[]) {
    this.#devicesList.set(data);
  }

  public updateDevicesList(data: Device[]) {
    this.#devicesList.update((value) => {
      if (value) {
        return [...value, ...data];
      } else {
        return [...data];
      }
    });
  }
}
