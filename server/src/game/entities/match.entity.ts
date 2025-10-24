import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Seat } from './seat.entity';
import { Round } from './round.entity';

@Entity('match')
export class Match {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  region: string;

  @Column({ name: 'ruleset_version', default: '1.0' })
  rulesetVersion: string;

  @Column({ type: 'smallint', name: 'max_players' })
  maxPlayers: number;

  @Column({ type: 'smallint', name: 'round_limit', default: 10 })
  roundLimit: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ nullable: true, name: 'ended_at' })
  endedAt?: Date;

  @OneToMany(() => Seat, seat => seat.match, { cascade: true })
  seats?: Seat[];

  @OneToMany(() => Round, round => round.match, { cascade: true })
  rounds?: Round[];
}