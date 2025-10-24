import { Repository } from 'typeorm';
import { Round } from './entities/round.entity';
import { CommitRevealService } from './commit-reveal.service';
export declare class RoundLogicService {
    private readonly roundRepository;
    private readonly commitRevealService;
    private readonly logger;
    constructor(roundRepository: Repository<Round>, commitRevealService: CommitRevealService);
    processBet(round: Round, userId: string): Promise<void>;
    processPass(round: Round, userId: string): Promise<void>;
    processCall(round: Round, userId: string): Promise<void>;
    processDeclare(round: Round, userId: string, choice: 'SHING' | 'NOT_SHING'): Promise<void>;
    private revealAndPayout;
    private calculatePayouts;
    startNewRound(matchId: string, roundNum: number, dealerSeat: number): Promise<Round>;
}
