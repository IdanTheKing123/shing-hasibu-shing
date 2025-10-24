import { Repository } from 'typeorm';
import { AppUser } from './entities/app-user.entity';
import { Profile } from './entities/profile.entity';
export declare class UsersService {
    private readonly userRepository;
    private readonly profileRepository;
    constructor(userRepository: Repository<AppUser>, profileRepository: Repository<Profile>);
    findById(id: string): Promise<AppUser | null>;
    findByHandle(handle: string): Promise<AppUser | null>;
    create(userData: Partial<AppUser>): Promise<AppUser>;
}
