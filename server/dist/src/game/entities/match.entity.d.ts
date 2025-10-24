import { Seat } from './seat.entity';
import { Round } from './round.entity';
export declare class Match {
    id: string;
    region: string;
    rulesetVersion: string;
    maxPlayers: number;
    roundLimit: number;
    createdAt: Date;
    endedAt?: Date;
    seats?: Seat[];
    rounds?: Round[];
}
