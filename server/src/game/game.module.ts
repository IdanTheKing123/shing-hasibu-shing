import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameService } from './game.service';
import { RoundLogicService } from './round-logic.service';
import { CommitRevealService } from './commit-reveal.service';
import { Match } from './entities/match.entity';
import { Seat } from './entities/seat.entity';
import { Round } from './entities/round.entity';
import { ActionLog } from './entities/action-log.entity';
import { ChipsModule } from '../chips/chips.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Match, Seat, Round, ActionLog]),
    ChipsModule,
  ],
  providers: [GameService, RoundLogicService, CommitRevealService],
  exports: [GameService],
})
export class GameModule {}