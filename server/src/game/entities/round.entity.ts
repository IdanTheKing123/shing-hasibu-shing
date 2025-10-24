import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Match } from './match.entity';
import { ActionLog } from './action-log.entity';

@Entity('round')
export class Round {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid', { name: 'match_id' })
  matchId: string;

  @Column('smallint', { name: 'round_num' })
  roundNum: number;

  @Column('smallint', { name: 'dealer_seat' })
  dealerSeat: number;

  @Column({ name: 'commit_hash' })
  commitHash: string;

  @Column({ nullable: true, name: 'reveal_card' })
  revealCard?: 'SHING' | 'BLANK';

  @Column({ nullable: true, name: 'reveal_nonce' })
  revealNonce?: string;

  @Column({ type: 'integer', default: 0 })
  pot: number;

  @Column()
  state: 'ANTE' | 'BETTING' | 'CALL_WINDOW' | 'SHOWDOWN' | 'ROTATE' | 'END';

  @CreateDateColumn({ name: 'started_at' })
  startedAt: Date;

  @Column({ nullable: true, name: 'ended_at' })
  endedAt?: Date;

  @ManyToOne(() => Match, match => match.rounds)
  @JoinColumn({ name: 'match_id' })
  match: Match;

  @OneToMany(() => ActionLog, actionLog => actionLog.round, { cascade: true })
  actions?: ActionLog[];
}