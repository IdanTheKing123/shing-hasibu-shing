import { Module } from '@nestjs/common';
import { GameGateway } from './game.gateway';
import { AuthModule } from '../auth/auth.module';
import { GameModule } from '../game/game.module';
import { MmModule } from '../mm/mm.module';

@Module({
  imports: [AuthModule, GameModule, MmModule],
  providers: [GameGateway],
  exports: [GameGateway],
})
export class GatewayModule {}