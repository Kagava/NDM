import { Entity, PrimaryGeneratedColumn, Column, OneToMany, UpdateDateColumn } from 'typeorm';
import { DeviceStatus } from '../enums/devices-status.enum';
import { DeviceType } from '../enums/device-type.enum';
@Entity()
export class DevicesEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 100, unique: true })
  name!: string;

  @Column({ unique: true })
  ipAddress!: string;

  @Column({
    type: 'varchar',
    enum: DeviceType,
  })
  type!: DeviceType;

  @Column({
    type: 'varchar',
    enum: DeviceStatus,
  })
  status!: DeviceStatus;

  @Column({ nullable: true })
  description?: string;

  @UpdateDateColumn()
  lastActivity?: Date;

  @Column({ nullable: true })
  error?: string;
}
