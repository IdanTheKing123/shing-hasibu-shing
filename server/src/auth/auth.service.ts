import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { ChipsService } from '../chips/chips.service';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly chipsService: ChipsService,
  ) {}

  async validateJWT(token: string): Promise<any> {
    try {
      return this.jwtService.verify(token);
    } catch (error) {
      throw new Error('Invalid JWT token');
    }
  }

  async validateUser(handle: string, password: string): Promise<any> {
    // In a real implementation, you'd verify password against hash
    const user = await this.usersService.findByHandle(handle);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    // For demo purposes, accept any password
    return user;
  }

  async register(handle: string, password: string, countryCode: string): Promise<any> {
    // Check if handle is already taken
    const existingUser = await this.usersService.findByHandle(handle);
    if (existingUser) {
      throw new Error('Handle already taken');
    }

    // Hash password (simplified for demo)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await this.usersService.create({
      id: uuidv4(),
      handle,
      countryCode,
    });

    // Initialize chip wallet with 1000 chips
    await this.chipsService.updateBalance(user.id, 1000);

    return user;
  }

  async generateTokens(userId: string): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = { sub: userId };
    
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return { accessToken, refreshToken };
  }

  async refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const payload = this.jwtService.verify(refreshToken);
      return this.generateTokens(payload.sub);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}