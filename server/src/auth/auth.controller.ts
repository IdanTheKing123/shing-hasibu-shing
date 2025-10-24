import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('refresh')
  async refresh(@Body() body: { refreshToken: string }) {
    const tokens = await this.authService.refreshTokens(body.refreshToken);
    return {
      accessJwt: tokens.accessToken,
      refreshJwt: tokens.refreshToken,
      requestId: `req_${Date.now()}`,
      serverTime: new Date().toISOString(),
    };
  }

  @Post('login')
  async login(@Body() body: { handle: string; password: string }) {
    const user = await this.authService.validateUser(body.handle, body.password);
    const tokens = await this.authService.generateTokens(user.id);
    
    return {
      user: {
        id: user.id,
        handle: user.handle,
      },
      accessJwt: tokens.accessToken,
      refreshJwt: tokens.refreshToken,
      requestId: `req_${Date.now()}`,
      serverTime: new Date().toISOString(),
    };
  }

  @Post('register')
  async register(@Body() body: { handle: string; password: string; countryCode: string }) {
    const user = await this.authService.register(body.handle, body.password, body.countryCode);
    const tokens = await this.authService.generateTokens(user.id);
    
    return {
      user: {
        id: user.id,
        handle: user.handle,
      },
      accessJwt: tokens.accessToken,
      refreshJwt: tokens.refreshToken,
      requestId: `req_${Date.now()}`,
      serverTime: new Date().toISOString(),
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@Request() req) {
    return {
      user: req.user,
      requestId: `req_${Date.now()}`,
      serverTime: new Date().toISOString(),
    };
  }
}