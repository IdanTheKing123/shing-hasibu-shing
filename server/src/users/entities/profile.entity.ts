import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { AppUser } from './app-user.entity';

@Entity('profile')
export class Profile {
  @PrimaryColumn('uuid', { name: 'user_id' })
  userId: string;

  @Column({ nullable: true, name: 'avatar_url' })
  avatarUrl?: string;

  @Column({ nullable: true })
  bio?: string;

  @Column({ default: 'en', name: 'language_code' })
  languageCode: string;

  @OneToOne(() => AppUser, user => user.profile)
  @JoinColumn({ name: 'user_id' })
  user: AppUser;
}