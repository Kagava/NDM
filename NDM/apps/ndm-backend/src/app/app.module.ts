import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { User } from './users/data/user.entity';
import { RefreshToken } from './users/data/refresh-token.entity';
import { DevicesModule } from './devices/devices.module';
import { DevicesEntity } from './devices/data/devices.entity';
import { LogModule } from './log/log.module';
import { LogEntity } from './log/data/log.entity';
import { EventEmitterModule } from '@nestjs/event-emitter';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'ndm-db.db',
      entities: [User, RefreshToken, DevicesEntity, LogEntity],
      synchronize: true,
      logging: true,
    }),
    EventEmitterModule.forRoot({
      wildcard: false,
      delimiter: '.',
      newListener: false,
      removeListener: false,
      maxListeners: 20,
      verboseMemoryLeak: true,
      ignoreErrors: false,
    }),
    UsersModule,
    DevicesModule,
    LogModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
