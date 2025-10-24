import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { ChipsService } from '../chips/chips.service';
export declare class AuthService {
    private readonly jwtService;
    private readonly usersService;
    private readonly chipsService;
    constructor(jwtService: JwtService, usersService: UsersService, chipsService: ChipsService);
    validateJWT(token: string): Promise<any>;
    validateUser(handle: string, password: string): Promise<any>;
    register(handle: string, password: string, countryCode: string): Promise<any>;
    generateTokens(userId: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    refreshTokens(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
}
