import { Repository } from 'typeorm';
import { Match } from './entities/match.entity';
import { Round } from './entities/round.entity';
import { ActionLog } from './entities/action-log.entity';
import { RoundLogicService } from './round-logic.service';
import { ChipsService } from '../chips/chips.service';
export declare class GameService {
    private readonly matchRepository;
    private readonly roundRepository;
    private readonly actionLogRepository;
    private readonly roundLogicService;
    private readonly chipsService;
    private readonly logger;
    constructor(matchRepository: Repository<Match>, roundRepository: Repository<Round>, actionLogRepository: Repository<ActionLog>, roundLogicService: RoundLogicService, chipsService: ChipsService);
    resumeGame(userId: string, matchId: string, tableToken: string): Promise<any>;
    processBet(userId: string, roundId: string): Promise<void>;
    processPass(userId: string, roundId: string): Promise<void>;
    processCall(userId: string, roundId: string): Promise<void>;
    processDeclare(userId: string, roundId: string, choice: 'SHING' | 'NOT_SHING'): Promise<void>;
    handlePlayerDisconnect(userId: string): Promise<void>;
    private getCurrentRound;
    private buildGameState;
    private isUserTurn;
    private logAction;
}
