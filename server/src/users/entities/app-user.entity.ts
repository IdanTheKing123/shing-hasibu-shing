import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToOne } from 'typeorm';
import { Profile } from './profile.entity';
import { ChipWallet } from '../../chips/entities/chip-wallet.entity';

@Entity('app_user')
export class AppUser {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 16 })
  handle: string;

  @Column({ length: 2, name: 'country_code' })
  countryCode: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToOne(() => Profile, profile => profile.user, { cascade: true })
  profile?: Profile;

  @OneToOne(() => ChipWallet, wallet => wallet.user, { cascade: true })
  chipWallet?: ChipWallet;
}