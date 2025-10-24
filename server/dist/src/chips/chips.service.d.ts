import { Repository } from 'typeorm';
import { ChipWallet } from './entities/chip-wallet.entity';
export declare class ChipsService {
    private readonly walletRepository;
    constructor(walletRepository: Repository<ChipWallet>);
    getBalance(userId: string): Promise<number>;
    updateBalance(userId: string, amount: number): Promise<ChipWallet>;
    debitChips(userId: string, amount: number): Promise<void>;
    creditChips(userId: string, amount: number): Promise<void>;
}
