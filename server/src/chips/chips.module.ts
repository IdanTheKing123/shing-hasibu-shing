import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChipsService } from './chips.service';
import { ChipWallet } from './entities/chip-wallet.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ChipWallet])],
  providers: [ChipsService],
  exports: [ChipsService],
})
export class ChipsModule {}