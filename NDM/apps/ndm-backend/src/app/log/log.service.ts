import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { DeviceCreatedEvent } from '../devices/events/device-add.event';
import { LogEntity } from './data/log.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { DeviceUpdateEvent } from '../devices/events/device-update.event';
import { DeviceDeleteEvent } from '../devices/events/device-delete.event';
import { OperationType } from './enums/Operation-type.enum';
@Injectable()
export class LogService {
  constructor(
    @InjectRepository(LogEntity)
    private logsRepository: Repository<LogEntity>,
  ) {}
  @OnEvent('device.created')
  handleDeviceCreated(event: DeviceCreatedEvent) {
    this.logsRepository.save(event);
    // console.log(`[LOG] Девайс добавлен: ${event.name} в ${event.date}`);
  }
  @OnEvent('device.updated')
  handleDeviceUpdated(event: DeviceUpdateEvent) {
    this.logsRepository.save(event);
    // console.log(`[LOG] Девайс изменен: ${event.name} в ${event.date}`);
  }
  @OnEvent('device.deleted')
  handleDeviceDelitin(event: DeviceDeleteEvent) {
    this.logsRepository.save(event);
    // console.log(`[LOG] Девайс удален: ${event.name} в ${event.date}`);
  }

  async findAll(
    search: string,
    ip: string[],
    type: string[],
    date_start: string,
    date_end: string,
    sort: string[],
    take: number,
    skip: number,
  ) {
    const queryBuilder = this.logsRepository.createQueryBuilder('log_entity');

    const conditionsSearch: string[] = [];
    const parametersSearch: Record<string, string> = {};
    if (search) {
      const paramName = `name_search`;
      const paramIpAddress = `ipAddress__search`;
      const paramDes = `desc__search`;
      conditionsSearch.push(`log_entity.name LIKE :${paramName}`);
      conditionsSearch.push(`log_entity.ipAddress LIKE :${paramIpAddress}`);
      conditionsSearch.push(`log_entity.description LIKE :${paramDes}`);
      parametersSearch[paramName] = `%${search}%`;
      parametersSearch[paramIpAddress] = `%${search}%`;
      parametersSearch[paramDes] = `%${search}%`;
    }
    queryBuilder.where(conditionsSearch.join(' OR '), parametersSearch);

    const conditionsIp: string[] = [];
    const ipNorm = Array.isArray(ip) ? ip : [ip];
    if (ipNorm.includes('ipv4')) {
      conditionsIp.push("log_entity.ipAddress LIKE '%.%.%.%'");
    }
    if (ipNorm.includes('ipv6')) {
      conditionsIp.push("log_entity.ipAddress LIKE '%:%'");
    }
    if (conditionsIp.length > 0) {
      queryBuilder.andWhere(`(${conditionsIp.join(' OR ')})`);
    }

    const conditionsType: string[] = [];
    const typeNorm = Array.isArray(type) ? type : [type];
    const validType: string[] = Object.values(OperationType);
    const parametersType: Record<string, string> = {};
    typeNorm.forEach((item, index) => {
      if (validType.includes(item)) {
        const paramName = `type_${index}`;
        conditionsType.push(`log_entity.type = :${paramName}`);
        parametersType[paramName] = item;
      }
    });
    if (conditionsType.length > 0) {
      queryBuilder.andWhere(`(${conditionsType.join(' OR ')})`, parametersType);
    }

    const conditionsDate: string[] = [];
    const parametersDate: Record<string, string> = {};
    const paramDataStartName = 'data_start';
    const paramDataEndName = 'data_end';
    if (date_start && date_end) {
      conditionsDate.push(`log_entity.date >= :${paramDataStartName}`);
      conditionsDate.push(`log_entity.date <= :${paramDataEndName}`);
      parametersDate[paramDataStartName] = date_start;
      parametersDate[paramDataEndName] = date_end;
      queryBuilder.andWhere(`(${conditionsDate.join(' AND ')})`, parametersDate);
    } else if (date_start) {
      conditionsDate.push(`log_entity.date >= :${paramDataStartName}`);
      parametersDate[paramDataStartName] = date_start;
      queryBuilder.andWhere(`(${conditionsDate})`, parametersDate);
    } else if (date_end) {
      conditionsDate.push(`log_entity.date <= :${paramDataEndName}`);
      parametersDate[paramDataEndName] = date_end;
      queryBuilder.andWhere(`(${conditionsDate})`, parametersDate);
    }

    const normSort = Array.isArray(sort) ? sort : [sort];
    const allowedSort = ['id', 'name', 'ipAddress', 'type', 'date', 'description'];
    normSort.forEach((item, index) => {
      const dividedItem = item.split(':');
      const divided2 = dividedItem[1] as 'ASC' | 'DESC';

      if (allowedSort.includes(dividedItem[0])) {
        if (index === 0) {
          queryBuilder.orderBy(`log_entity.${dividedItem[0]}`, `${divided2}`);
        } else {
          queryBuilder.addOrderBy(`log_entity.${dividedItem[0]}`, `${divided2}`);
        }
      }
    });
    queryBuilder.skip(skip);
    queryBuilder.take(take);
    return queryBuilder.getMany();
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
          ]
        : {};

    const logs = await this.logsRepository.find({
      select: { name: true, ipAddress: true, description: true },
      where: whereCondition,
    });
    const lowerSearch = search.toLowerCase();

    return logs.flatMap((logs) => {
      const matches: Record<string, string>[] = [];
      if (logs.name?.toLowerCase().includes(lowerSearch)) matches.push({ name: logs.name });
      if (logs.ipAddress?.toLowerCase().includes(lowerSearch))
        matches.push({ ipAddress: logs.ipAddress });
      if (logs.description?.toLowerCase().includes(lowerSearch))
        matches.push({ desc: logs.description });

      return matches;
    });
  }
}
