import { Match } from './match.entity';
import { ActionLog } from './action-log.entity';
export declare class Round {
    id: string;
    matchId: string;
    roundNum: number;
    dealerSeat: number;
    commitHash: string;
    revealCard?: 'SHING' | 'BLANK';
    revealNonce?: string;
    pot: number;
    state: 'ANTE' | 'BETTING' | 'CALL_WINDOW' | 'SHOWDOWN' | 'ROTATE' | 'END';
    startedAt: Date;
    endedAt?: Date;
    match: Match;
    actions?: ActionLog[];
}
