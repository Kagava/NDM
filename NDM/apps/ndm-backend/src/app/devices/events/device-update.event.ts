import { OperationType } from '../../log/enums/Operation-type.enum';

export class DeviceUpdateEvent {
  constructor(
    public readonly name: string,
    public readonly ipAddress: string,
    public readonly type: OperationType,
    public readonly date: Date = new Date(),
    public readonly description?: string,
  ) {}
}
