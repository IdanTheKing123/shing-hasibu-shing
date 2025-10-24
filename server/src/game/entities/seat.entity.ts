import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Match } from './match.entity';
import { AppUser } from '../../users/entities/app-user.entity';

@Entity('seat')
export class Seat {
  @PrimaryColumn('uuid', { name: 'match_id' })
  matchId: string;

  @PrimaryColumn('smallint', { name: 'seat_index' })
  seatIndex: number;

  @Column('uuid', { nullable: true, name: 'user_id' })
  userId?: string;

  @ManyToOne(() => Match, match => match.seats)
  @JoinColumn({ name: 'match_id' })
  match: Match;

  @ManyToOne(() => AppUser)
  @JoinColumn({ name: 'user_id' })
  user?: AppUser;
}