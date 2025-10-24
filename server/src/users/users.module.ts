import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { AppUser } from './entities/app-user.entity';
import { Profile } from './entities/profile.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AppUser, Profile])],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}