import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Round } from './entities/round.entity';
import { CommitRevealService } from './commit-reveal.service';

@Injectable()
export class RoundLogicService {
  private readonly logger = new Logger(RoundLogicService.name);

  constructor(
    @InjectRepository(Round)
    private readonly roundRepository: Repository<Round>,
    private readonly commitRevealService: CommitRevealService,
  ) {}

  async processBet(round: Round, userId: string): Promise<void> {
    // Mark that this user has bet
    // Check if all players have acted
    // If so, move to CALL_WINDOW or end round if no calls
    
    // For now, transition to CALL_WINDOW
    round.state = 'CALL_WINDOW';
    await this.roundRepository.save(round);
    
    this.logger.log(`Round ${round.id}: User ${userId} bet, transitioning to CALL_WINDOW`);
  }

  async processPass(round: Round, userId: string): Promise<void> {
    // Mark that this user has passed
    // Check if all players have acted
    // Move to next player or next phase
    
    this.logger.log(`Round ${round.id}: User ${userId} passed`);
  }

  async processCall(round: Round, userId: string): Promise<void> {
    // A call has been made, transition to SHOWDOWN
    round.state = 'SHOWDOWN';
    await this.roundRepository.save(round);
    
    this.logger.log(`Round ${round.id}: User ${userId} called, transitioning to SHOWDOWN`);
  }

  async processDeclare(round: Round, userId: string, choice: 'SHING' | 'NOT_SHING'): Promise<void> {
    // Record the declaration
    // Check if all participants have declared
    // If so, reveal card and calculate payouts
    
    this.logger.log(`Round ${round.id}: User ${userId} declared ${choice}`);
    
    // For demo purposes, immediately reveal and end round
    await this.revealAndPayout(round);
  }

  private async revealAndPayout(round: Round): Promise<void> {
    // Reveal the committed card
    const revealResult = this.commitRevealService.reveal(round.commitHash);
    
    round.revealCard = revealResult.card;
    round.revealNonce = revealResult.nonce;
    round.state = 'END';
    round.endedAt = new Date();
    
    await this.roundRepository.save(round);
    
    // Calculate and distribute payouts
    await this.calculatePayouts(round);
    
    this.logger.log(`Round ${round.id}: Revealed ${revealResult.card}, round ended`);
  }

  private async calculatePayouts(round: Round): Promise<void> {
    // Implementation of payout logic based on declarations and revealed card
    // This would involve:
    // 1. Get all declarations from ActionLog
    // 2. Compare with revealed card
    // 3. Split pot among winners
    // 4. Update chip balances
    
    this.logger.log(`Round ${round.id}: Calculating payouts for pot of ${round.pot}`);
  }

  async startNewRound(matchId: string, roundNum: number, dealerSeat: number): Promise<Round> {
    const commitResult = this.commitRevealService.generateCommit();
    
    const round = new Round();
    round.matchId = matchId;
    round.roundNum = roundNum;
    round.dealerSeat = dealerSeat;
    round.commitHash = commitResult.hash;
    round.state = 'ANTE';
    round.pot = 0;
    
    return this.roundRepository.save(round);
  }
}