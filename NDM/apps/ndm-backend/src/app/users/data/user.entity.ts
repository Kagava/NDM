import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { UserRole } from '../enums/user-role';
import { RefreshToken } from './refresh-token.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 100, unique: true })
  login!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column({
    type: 'varchar',
    enum: UserRole,
  })
  role!: UserRole;

  @OneToMany(() => RefreshToken, (token) => token.user, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  tokens!: RefreshToken[];
}
