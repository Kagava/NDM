import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';
import { OperationType } from '../enums/Operation-type.enum';

@Entity()
export class LogEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column()
  ipAddress!: string;

  @Column({
    type: 'varchar',
    enum: OperationType,
  })
  type!: OperationType;

  @UpdateDateColumn()
  date?: Date;

  @Column()
  @Column({ nullable: true })
  description!: string;
}
