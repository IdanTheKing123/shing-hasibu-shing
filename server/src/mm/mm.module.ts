import { Module } from '@nestjs/common';
import { MmService } from './mm.service';
import { GameModule } from '../game/game.module';

@Module({
  imports: [GameModule],
  providers: [MmService],
  exports: [MmService],
})
export class MmModule {}