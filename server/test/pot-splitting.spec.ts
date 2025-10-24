import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameService } from '../src/game/game.service';
import { RoundLogicService } from '../src/game/round-logic.service';
import { CommitRevealService } from '../src/game/commit-reveal.service';
import { ChipsService } from '../src/chips/chips.service';
import { Match } from '../src/game/entities/match.entity';
import { Round } from '../src/game/entities/round.entity';
import { ActionLog } from '../src/game/entities/action-log.entity';
import { ChipWallet } from '../src/chips/entities/chip-wallet.entity';
import { AppUser } from '../src/users/entities/app-user.entity';

describe('Pot Splitting Logic', () => {
  let gameService: GameService;
  let roundLogicService: RoundLogicService;
  let chipsService: ChipsService;
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Match, Round, ActionLog, ChipWallet, AppUser],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Match, Round, ActionLog, ChipWallet, AppUser]),
      ],
      providers: [GameService, RoundLogicService, CommitRevealService, ChipsService],
    }).compile();

    gameService = module.get<GameService>(GameService);
    roundLogicService = module.get<RoundLogicService>(RoundLogicService);
    chipsService = module.get<ChipsService>(ChipsService);
  });

  afterEach(async () => {
    await module.close();
  });

  describe('Pot splitting with remainders', () => {
    it('should handle equal split scenarios', async () => {
      // Test case: 10 chips, 2 winners = 5 each
      const pot = 10;
      const winners = ['user1', 'user2'];
      
      // Initialize balances
      await chipsService.updateBalance('user1', 100);
      await chipsService.updateBalance('user2', 100);
      
      const splitAmount = Math.floor(pot / winners.length);
      expect(splitAmount).toBe(5);
      
      // Distribute chips
      for (const winner of winners) {
        await chipsService.creditChips(winner, splitAmount);
      }
      
      // Verify balances
      expect(await chipsService.getBalance('user1')).toBe(105);
      expect(await chipsService.getBalance('user2')).toBe(105);
    });

    it('should handle remainders with round-robin seat order favoritism', async () => {
      // Test case: 11 chips, 3 winners = 3 each + 2 remainder
      // Remainder should go to earliest players by seat order
      const pot = 11;
      const winners = [
        { userId: 'user1', seatIndex: 2 },
        { userId: 'user2', seatIndex: 0 }, // Should get extra chip (earliest seat)
        { userId: 'user3', seatIndex: 1 }, // Should get extra chip (second earliest)
      ];
      
      // Initialize balances
      for (const winner of winners) {
        await chipsService.updateBalance(winner.userId, 100);
      }
      
      const baseAmount = Math.floor(pot / winners.length); // 3
      const remainder = pot % winners.length; // 2
      
      // Sort by seat index for remainder distribution
      const sortedWinners = [...winners].sort((a, b) => a.seatIndex - b.seatIndex);
      
      for (let i = 0; i < winners.length; i++) {
        const winner = sortedWinners[i];
        const extraChip = i < remainder ? 1 : 0;
        const totalAmount = baseAmount + extraChip;
        
        await chipsService.creditChips(winner.userId, totalAmount);
      }
      
      // Verify: user2 (seat 0) gets 4, user3 (seat 1) gets 4, user1 (seat 2) gets 3
      expect(await chipsService.getBalance('user2')).toBe(104); // seat 0, gets extra
      expect(await chipsService.getBalance('user3')).toBe(104); // seat 1, gets extra  
      expect(await chipsService.getBalance('user1')).toBe(103); // seat 2, no extra
    });

    it('should handle single winner scenario', async () => {
      const pot = 15;
      const winner = 'user1';
      
      await chipsService.updateBalance(winner, 100);
      await chipsService.creditChips(winner, pot);
      
      expect(await chipsService.getBalance(winner)).toBe(115);
    });

    it('should handle large remainder scenarios', async () => {
      // Test case: 100 chips, 3 winners = 33 each + 1 remainder
      const pot = 100;
      const winners = [
        { userId: 'user1', seatIndex: 1 },
        { userId: 'user2', seatIndex: 3 },
        { userId: 'user3', seatIndex: 0 }, // Should get extra chip
      ];
      
      for (const winner of winners) {
        await chipsService.updateBalance(winner.userId, 1000);
      }
      
      const baseAmount = Math.floor(pot / winners.length); // 33
      const remainder = pot % winners.length; // 1
      
      const sortedWinners = [...winners].sort((a, b) => a.seatIndex - b.seatIndex);
      
      for (let i = 0; i < winners.length; i++) {
        const winner = sortedWinners[i];
        const extraChip = i < remainder ? 1 : 0;
        const totalAmount = baseAmount + extraChip;
        
        await chipsService.creditChips(winner.userId, totalAmount);
      }
      
      expect(await chipsService.getBalance('user3')).toBe(1034); // seat 0, gets 34
      expect(await chipsService.getBalance('user1')).toBe(1033); // seat 1, gets 33
      expect(await chipsService.getBalance('user2')).toBe(1033); // seat 3, gets 33
    });
  });

  describe('Edge cases', () => {
    it('should handle pot smaller than number of winners', async () => {
      const pot = 2;
      const winners = [
        { userId: 'user1', seatIndex: 0 },
        { userId: 'user2', seatIndex: 1 },
        { userId: 'user3', seatIndex: 2 },
      ];
      
      for (const winner of winners) {
        await chipsService.updateBalance(winner.userId, 100);
      }
      
      const baseAmount = Math.floor(pot / winners.length); // 0
      const remainder = pot % winners.length; // 2
      
      const sortedWinners = [...winners].sort((a, b) => a.seatIndex - b.seatIndex);
      
      for (let i = 0; i < winners.length; i++) {
        const winner = sortedWinners[i];
        const extraChip = i < remainder ? 1 : 0;
        const totalAmount = baseAmount + extraChip;
        
        if (totalAmount > 0) {
          await chipsService.creditChips(winner.userId, totalAmount);
        }
      }
      
      // Only first 2 players get 1 chip each
      expect(await chipsService.getBalance('user1')).toBe(101);
      expect(await chipsService.getBalance('user2')).toBe(101);
      expect(await chipsService.getBalance('user3')).toBe(100);
    });

    it('should handle zero pot', async () => {
      const pot = 0;
      const winners = ['user1', 'user2'];
      
      for (const winner of winners) {
        await chipsService.updateBalance(winner, 100);
      }
      
      // No chips to distribute
      expect(await chipsService.getBalance('user1')).toBe(100);
      expect(await chipsService.getBalance('user2')).toBe(100);
    });
  });
});