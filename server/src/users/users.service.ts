import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppUser } from './entities/app-user.entity';
import { Profile } from './entities/profile.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(AppUser)
    private readonly userRepository: Repository<AppUser>,
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
  ) {}

  async findById(id: string): Promise<AppUser | null> {
    return this.userRepository.findOne({
      where: { id },
      relations: ['profile', 'chipWallet'],
    });
  }

  async findByHandle(handle: string): Promise<AppUser | null> {
    return this.userRepository.findOne({
      where: { handle },
      relations: ['profile', 'chipWallet'],
    });
  }

  async create(userData: Partial<AppUser>): Promise<AppUser> {
    const user = this.userRepository.create(userData);
    return this.userRepository.save(user);
  }
}