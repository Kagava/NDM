import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DevicesEntity } from './data/devices.entity';
import { DeviceCreateDto } from './dto/create-device.dto';
import { UpdateDeviceDto } from './dto/update-device.dto';
import { DeviceType } from './enums/device-type.enum';
import { DeviceStatus } from './enums/devices-status.enum';
import { DeviceCreatedEvent } from './events/device-add.event';
import { DeviceUpdateEvent } from './events/device-update.event';
import { DeviceDeleteEvent } from './events/device-delete.event';
import { OperationType } from '../log/enums/Operation-type.enum';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(DevicesEntity)
    private devicesRepository: Repository<DevicesEntity>,
    private eventEmitter: EventEmitter2,
  ) {}

  async registerDevice(deviceCreateDto: DeviceCreateDto): Promise<DevicesEntity> {
    const { name, ipAddress } = deviceCreateDto;
    const existingDevice = await this.devicesRepository.findOne({
      where: [{ name }, { ipAddress }],
    });
    if (existingDevice) {
      throw new ConflictException('Устройство с таким именем/адресом уже существует');
    }
    const device = this.devicesRepository.create({ ...deviceCreateDto });
    this.eventEmitter.emit(
      'device.created',
      new DeviceCreatedEvent(device.name, device.ipAddress, OperationType.CONNECTED),
    );
    return this.devicesRepository.save(device);
  }

  async findAllDevices(
    ip: string[],
    date_start: string,
    date_end: string,
    type: string[],
    status: string[],
    description: boolean,
    error: boolean,
    sort: string[],
    take: number,
  ): Promise<DevicesEntity[]> {
    const sortingKeys = Array.isArray(sort) ? sort : [sort];
    const allowedFields = [
      'id',
      'name',
      'ipAddress',
      'type',
      'status',
      'description',
      'lastActivity',
      'error',
    ];
    const validKeys = sortingKeys.filter((key) => allowedFields.includes(key));
    const orderObj = Object.fromEntries(validKeys.map((key) => [key, 'ASC' as const])) as Record<
      string,
      'ASC' | 'DESC'
    >;
    const ips = Array.isArray(ip) ? ip : [ip];
    const types = Array.isArray(type) ? type : [type];
    const statuses = Array.isArray(status) ? status : [status];
    let whereCondition = {};

    const findDevices = await this.devicesRepository.find({
      skip: 0,
      take: take,
      order: orderObj,
    });
    const result: DevicesEntity[] = findDevices.map((item: DevicesEntity) => {
      return {
        id: item.id,
        name: item.name,
        ipAddress: item.ipAddress,
        type: item.type,
        status: item.status,
        description: item.description,
        lastActivity: item.lastActivity,
        error: item.error,
      } as DevicesEntity;
    });
    return result;
  }

  async findAll(
    search: string,
    ip: string[],
    type: string[],
    status: string[],
    description: string,
    error: string,
    date_start: string,
    date_end: string,
    sort: string[],
    take: number,
    skip: number,
  ) {
    const queryBuilder = this.devicesRepository.createQueryBuilder('devices_entity');

    const conditionsSerch: string[] = [];
    const parametersSearch: Record<string, string> = {};
    if (search) {
      const paramNameName = `name_search`;
      const paramNameIpAddress = `ipAddress__search`;
      const paramNameDes = `desc__search`;
      const paramNameErr = `err__search`;
      conditionsSerch.push(`devices_entity.name LIKE :${paramNameName}`);
      conditionsSerch.push(`devices_entity.ipAddress LIKE :${paramNameIpAddress}`);
      conditionsSerch.push(`devices_entity.description LIKE :${paramNameDes}`);
      conditionsSerch.push(`devices_entity.error LIKE :${paramNameErr}`);
      parametersSearch[paramNameName] = `%${search}%`;
      parametersSearch[paramNameIpAddress] = `%${search}%`;
      parametersSearch[paramNameDes] = `%${search}%`;
      parametersSearch[paramNameErr] = `%${search}%`;
    }
    queryBuilder.where(conditionsSerch.join(' OR '), parametersSearch);

    const conditionsIp: string[] = [];
    const ipNorm = Array.isArray(ip) ? ip : [ip];
    if (ipNorm.includes('ipv4')) {
      conditionsIp.push("devices_entity.ipAddress LIKE '%.%.%.%'");
    }
    if (ipNorm.includes('ipv6')) {
      conditionsIp.push("devices_entity.ipAddress LIKE '%:%'");
    }
    if (conditionsIp.length > 0) {
      queryBuilder.andWhere(`(${conditionsIp.join(' OR ')})`);
    }

    const conditionsType: string[] = [];
    const typeNorm = Array.isArray(type) ? type : [type];
    const validType: string[] = Object.values(DeviceType);
    const parametersType: Record<string, string> = {};
    typeNorm.forEach((item, index) => {
      if (validType.includes(item)) {
        const paramName = `type_${index}`;
        conditionsType.push(`devices_entity.type = :${paramName}`);
        parametersType[paramName] = item;
      }
    });
    if (conditionsType.length > 0) {
      queryBuilder.andWhere(`(${conditionsType.join(' OR ')})`, parametersType);
    }

    const conditionsStatus: string[] = [];
    const statusNorm = Array.isArray(status) ? status : [status];
    const validStatus: string[] = Object.values(DeviceStatus);
    const parametersStatus: Record<string, string> = {};
    statusNorm.forEach((item, index) => {
      if (validStatus.includes(item)) {
        const paramName = `status_${index}`;
        conditionsStatus.push(`devices_entity.status = :${paramName}`);
        parametersStatus[paramName] = item;
      }
    });
    if (conditionsStatus.length > 0) {
      queryBuilder.andWhere(`(${conditionsStatus.join(' OR ')})`, parametersStatus);
    }
    if (description == 'false') {
      queryBuilder.andWhere(`(devices_entity.description IS NULL)`);
    } else if (description == 'true') {
      queryBuilder.andWhere(`(devices_entity.description IS NOT NULL)`);
    }

    if (error == 'false') {
      queryBuilder.andWhere(`(devices_entity.error IS NULL)`);
    } else if (error == 'true') {
      queryBuilder.andWhere(`(devices_entity.error IS NOT NULL)`);
    }

    const conditionsDate: string[] = [];
    const parametersDate: Record<string, string> = {};
    const paramDataStartName = 'data_start';
    const paramDataEndName = 'data_end';
    if (date_start && date_end) {
      conditionsDate.push(`devices_entity.lastActivity >= :${paramDataStartName}`);
      conditionsDate.push(`devices_entity.lastActivity <= :${paramDataEndName}`);
      parametersDate[paramDataStartName] = date_start;
      parametersDate[paramDataEndName] = date_end;
      queryBuilder.andWhere(`(${conditionsDate.join(' AND ')})`, parametersDate);
    } else if (date_start) {
      conditionsDate.push(`devices_entity.lastActivity >= :${paramDataStartName}`);
      parametersDate[paramDataStartName] = date_start;
      queryBuilder.andWhere(`(${conditionsDate})`, parametersDate);
    } else if (date_end) {
      conditionsDate.push(`devices_entity.lastActivity <= :${paramDataEndName}`);
      parametersDate[paramDataEndName] = date_end;
      queryBuilder.andWhere(`(${conditionsDate})`, parametersDate);
    }

    const normSort = Array.isArray(sort) ? sort : [sort];
    const allowedSort = [
      'id',
      'name',
      'ipAddress',
      'type',
      'status',
      'description',
      'lastActivity',
      'error',
    ];
    normSort.forEach((item, index) => {
      const dividedItem = item.split(':');
      const divided2 = dividedItem[1] as 'ASC' | 'DESC';

      if (allowedSort.includes(dividedItem[0])) {
        if (index === 0) {
          queryBuilder.orderBy(`devices_entity.${dividedItem[0]}`, `${divided2}`);
        } else {
          queryBuilder.addOrderBy(`devices_entity.${dividedItem[0]}`, `${divided2}`);
        }
      }
    });
    queryBuilder.take(take);
    queryBuilder.skip(skip);

    return queryBuilder.getMany();
  }

  async findOne(id: string): Promise<DevicesEntity> {
    const device = await this.devicesRepository.findOneBy({ id: id });
    if (!device) {
      throw new NotFoundException(`Device with ID ${id} not found`);
    }

    return device;
  }

  async updateDevice(id: string, updateDeviceDto: UpdateDeviceDto): Promise<DevicesEntity> {
    await this.devicesRepository.update(id, updateDeviceDto);
    const device = await this.devicesRepository.findOne({ where: { id: id } });
    if (device) {
      this.eventEmitter.emit(
        'device.updated',
        new DeviceUpdateEvent(device!.name, device!.ipAddress, OperationType.RECONFIGURED),
      );
    }
    return this.findOne(id);
  }

  async deleteDevise(id: string): Promise<void> {
    const device = await this.devicesRepository.findOne({ where: { id: id } });
    if (device) {
      this.eventEmitter.emit(
        'device.deleted',
        new DeviceDeleteEvent(device!.name, device!.ipAddress, OperationType.DISCONNECTED),
      );
    }
    const result = await this.devicesRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Device with ID ${id} not found`);
    }
  }

  async findOneById(deviceId: string): Promise<DevicesEntity | null> {
    const device = await this.devicesRepository.findOne({ where: { id: deviceId } });
    let resultDevice = null;
    if (device) {
      resultDevice = {
        id: device.id,
        name: device.name,
        ipAddress: device.ipAddress,
        type: device.type,
        status: device.status,
        description: device.description,
        lastActivity: device.lastActivity,
        error: device.error,
      } as DevicesEntity;
    }
    return resultDevice;
  }

  async findOneByName(name: string): Promise<DevicesEntity | null> {
    return this.devicesRepository.findOne({
      where: [{ name: name }],
    });
  }

  async findForSearch(search: string): Promise<Record<string, string>[] | null> {
    if (!search) {
      return new Promise((resolve) => {
        resolve(null);
      });
    }
    const whereCondition =
      search && search.trim() !== ''
        ? [
            { name: ILike(`%${search}%`) },
            { ipAddress: ILike(`%${search}%`) },
            { description: ILike(`%${search}%`) },
            { error: ILike(`%${search}%`) },
          ]
        : {};

    const devices = await this.devicesRepository.find({
      select: { name: true, ipAddress: true, description: true, error: true },
      where: whereCondition,
    });
    const lowerSearch = search.toLowerCase();

    return devices.flatMap((devices) => {
      const matches: Record<string, string>[] = [];
      if (devices.name?.toLowerCase().includes(lowerSearch)) matches.push({ name: devices.name });
      if (devices.ipAddress?.toLowerCase().includes(lowerSearch))
        matches.push({ ipAddress: devices.ipAddress });
      if (devices.description?.toLowerCase().includes(lowerSearch))
        matches.push({ desc: devices.description });
      if (devices.error?.toLowerCase().includes(lowerSearch)) matches.push({ err: devices.error });
      return matches;
    });
  }
  async findAllStatuses(): Promise<number[]> {
    return await this.devicesRepository
      .createQueryBuilder('devices_entity')
      .select('devices_entity.status', 'status')
      .addSelect('COUNT(devices_entity.status)', 'count')
      .groupBy('devices_entity.status')
      .getRawMany();
  }
}
