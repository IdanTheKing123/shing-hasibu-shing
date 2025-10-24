import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn, UpdateDateColumn } from 'typeorm';
import { AppUser } from '../../users/entities/app-user.entity';

@Entity('chip_wallet')
export class ChipWallet {
  @PrimaryColumn('uuid', { name: 'user_id' })
  userId: string;

  @Column({ type: 'integer', default: 1000 })
  balance: number;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToOne(() => AppUser, user => user.chipWallet)
  @JoinColumn({ name: 'user_id' })
  user: AppUser;
}