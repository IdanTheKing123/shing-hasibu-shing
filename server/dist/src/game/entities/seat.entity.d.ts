import { Match } from './match.entity';
import { AppUser } from '../../users/entities/app-user.entity';
export declare class Seat {
    matchId: string;
    seatIndex: number;
    userId?: string;
    match: Match;
    user?: AppUser;
}
