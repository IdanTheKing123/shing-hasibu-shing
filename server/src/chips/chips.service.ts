import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChipWallet } from './entities/chip-wallet.entity';

@Injectable()
export class ChipsService {
  constructor(
    @InjectRepository(ChipWallet)
    private readonly walletRepository: Repository<ChipWallet>,
  ) {}

  async getBalance(userId: string): Promise<number> {
    const wallet = await this.walletRepository.findOne({
      where: { userId },
    });
    return wallet?.balance || 0;
  }

  async updateBalance(userId: string, amount: number): Promise<ChipWallet> {
    let wallet = await this.walletRepository.findOne({
      where: { userId },
    });

    if (!wallet) {
      wallet = this.walletRepository.create({
        userId,
        balance: amount,
      });
    } else {
      wallet.balance += amount;
      if (wallet.balance < 0) {
        throw new Error('Insufficient chips');
      }
    }

    return this.walletRepository.save(wallet);
  }

  async debitChips(userId: string, amount: number): Promise<void> {
    await this.updateBalance(userId, -amount);
  }

  async creditChips(userId: string, amount: number): Promise<void> {
    await this.updateBalance(userId, amount);
  }
}