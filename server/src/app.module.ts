import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { GatewayModule } from './gateway/gateway.module';
import { GameModule } from './game/game.module';
import { UsersModule } from './users/users.module';
import { ChipsModule } from './chips/chips.module';
import { MmModule } from './mm/mm.module';
import { TelemetryModule } from './telemetry/telemetry.module';
import { databaseConfig } from './config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: databaseConfig,
      inject: [],
    }),
    AuthModule,
    GatewayModule,
    GameModule,
    UsersModule,
    ChipsModule,
    MmModule,
    TelemetryModule,
  ],
})
export class AppModule {}