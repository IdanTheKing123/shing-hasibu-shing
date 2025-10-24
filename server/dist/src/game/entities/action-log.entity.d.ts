import { Round } from './round.entity';
import { AppUser } from '../../users/entities/app-user.entity';
export declare class ActionLog {
    id: number;
    roundId: string;
    userId?: string;
    action: 'ANTE' | 'BET' | 'PASS' | 'CALL' | 'DECLARE_SHING' | 'DECLARE_NOT_SHING' | 'TIMEOUT';
    amount: number;
    occurredAt: Date;
    round: Round;
    user?: AppUser;
}
