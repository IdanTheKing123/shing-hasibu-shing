import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from './entities/match.entity';
import { Round } from './entities/round.entity';
import { ActionLog } from './entities/action-log.entity';
import { RoundLogicService } from './round-logic.service';
import { ChipsService } from '../chips/chips.service';

@Injectable()
export class GameService {
  private readonly logger = new Logger(GameService.name);

  constructor(
    @InjectRepository(Match)
    private readonly matchRepository: Repository<Match>,
    @InjectRepository(Round)
    private readonly roundRepository: Repository<Round>,
    @InjectRepository(ActionLog)
    private readonly actionLogRepository: Repository<ActionLog>,
    private readonly roundLogicService: RoundLogicService,
    private readonly chipsService: ChipsService,
  ) {}

  async resumeGame(userId: string, matchId: string, tableToken: string): Promise<any> {
    const match = await this.matchRepository.findOne({
      where: { id: matchId },
      relations: ['seats', 'rounds'],
    });

    if (!match) {
      throw new Error('Match not found');
    }

    // Verify table token and user authorization
    // In a real implementation, validate the tableToken

    const currentRound = await this.getCurrentRound(matchId);
    const gameState = await this.buildGameState(match, currentRound, userId);

    return gameState;
  }

  async processBet(userId: string, roundId: string): Promise<void> {
    const round = await this.roundRepository.findOne({
      where: { id: roundId },
      relations: ['match', 'match.seats'],
    });

    if (!round || round.state !== 'BETTING') {
      throw new Error('Invalid round state for betting');
    }

    // Verify it's the user's turn
    if (!this.isUserTurn(userId, round)) {
      throw new Error('Not your turn');
    }

    // Check if user has enough chips
    const userChips = await this.chipsService.getBalance(userId);
    if (userChips < 1) {
      throw new Error('Insufficient chips');
    }

    // Process the bet
    await this.chipsService.debitChips(userId, 1);
    round.pot += 1;

    // Log the action
    await this.logAction(roundId, userId, 'BET', 1);

    // Update round state
    await this.roundLogicService.processBet(round, userId);
  }

  async processPass(userId: string, roundId: string): Promise<void> {
    const round = await this.roundRepository.findOne({
      where: { id: roundId },
      relations: ['match', 'match.seats'],
    });

    if (!round || round.state !== 'BETTING') {
      throw new Error('Invalid round state for passing');
    }

    if (!this.isUserTurn(userId, round)) {
      throw new Error('Not your turn');
    }

    await this.logAction(roundId, userId, 'PASS', 0);
    await this.roundLogicService.processPass(round, userId);
  }

  async processCall(userId: string, roundId: string): Promise<void> {
    const round = await this.roundRepository.findOne({
      where: { id: roundId },
      relations: ['match', 'match.seats'],
    });

    if (!round || round.state !== 'CALL_WINDOW') {
      throw new Error('Invalid round state for calling');
    }

    const userChips = await this.chipsService.getBalance(userId);
    if (userChips < 1) {
      throw new Error('Insufficient chips');
    }

    await this.chipsService.debitChips(userId, 1);
    round.pot += 1;

    await this.logAction(roundId, userId, 'CALL', 1);
    await this.roundLogicService.processCall(round, userId);
  }

  async processDeclare(userId: string, roundId: string, choice: 'SHING' | 'NOT_SHING'): Promise<void> {
    const round = await this.roundRepository.findOne({
      where: { id: roundId },
      relations: ['match', 'match.seats'],
    });

    if (!round || round.state !== 'SHOWDOWN') {
      throw new Error('Invalid round state for declaring');
    }

    const action = choice === 'SHING' ? 'DECLARE_SHING' : 'DECLARE_NOT_SHING';
    await this.logAction(roundId, userId, action as any, 0);
    
    await this.roundLogicService.processDeclare(round, userId, choice);
  }

  async handlePlayerDisconnect(userId: string): Promise<void> {
    // Handle player disconnection
    // In a real implementation, this would:
    // 1. Mark player as disconnected
    // 2. Start a reconnection timer
    // 3. Handle timeouts appropriately
    this.logger.log(`Player ${userId} disconnected`);
  }

  private async getCurrentRound(matchId: string): Promise<Round | null> {
    return this.roundRepository.findOne({
      where: { matchId, endedAt: null },
      order: { roundNum: 'DESC' },
    });
  }

  private async buildGameState(match: Match, round: Round | null, userId: string): Promise<any> {
    // Build the complete game state for the client
    return {
      matchId: match.id,
      currentRound: round?.roundNum || 1,
      roundLimit: match.roundLimit,
      phase: round?.state || 'WAITING',
      pot: round?.pot || 0,
      seats: match.seats || [],
      dealerSeat: round?.dealerSeat || 0,
      myUserId: userId,
      // Add more state as needed
    };
  }

  private isUserTurn(userId: string, round: Round): boolean {
    // Logic to determine if it's the user's turn
    // This would be more complex in a real implementation
    return true; // Simplified for now
  }

  private async logAction(
    roundId: string,
    userId: string,
    action: 'BET' | 'PASS' | 'CALL' | 'DECLARE_SHING' | 'DECLARE_NOT_SHING',
    amount: number,
  ): Promise<void> {
    const actionLog = this.actionLogRepository.create({
      roundId,
      userId,
      action,
      amount,
    });

    await this.actionLogRepository.save(actionLog);
  }
}