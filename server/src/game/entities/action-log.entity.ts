import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Round } from './round.entity';
import { AppUser } from '../../users/entities/app-user.entity';

@Entity('action_log')
export class ActionLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('uuid', { name: 'round_id' })
  roundId: string;

  @Column('uuid', { nullable: true, name: 'user_id' })
  userId?: string;

  @Column()
  action: 'ANTE' | 'BET' | 'PASS' | 'CALL' | 'DECLARE_SHING' | 'DECLARE_NOT_SHING' | 'TIMEOUT';

  @Column({ type: 'integer', default: 0 })
  amount: number;

  @CreateDateColumn({ name: 'occurred_at' })
  occurredAt: Date;

  @ManyToOne(() => Round, round => round.actions)
  @JoinColumn({ name: 'round_id' })
  round: Round;

  @ManyToOne(() => AppUser)
  @JoinColumn({ name: 'user_id' })
  user?: AppUser;
}