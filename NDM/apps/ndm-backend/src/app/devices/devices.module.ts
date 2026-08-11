import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevicesEntity } from './data/devices.entity';
import { DevicesService } from './devices.service';
import { DevicesController } from './devices.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DevicesEntity])],
  providers: [DevicesService],
  controllers: [DevicesController],
  exports: [DevicesService, TypeOrmModule],
})
export class DevicesModule {}
