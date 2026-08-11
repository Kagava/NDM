import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current.user.decorator';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const user = await this.authService.validateUser(loginDto.login, loginDto.password);
    const result = await this.authService.login(user);
    // Устанавливаем refresh токен в HTTP-only cookie
    response.cookie('refresh_token', result.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: parseInt(process.env.REFRESH_TOKEN_EXPIRATION || '7') * 24 * 60 * 60 * 1000, // в миллисекундах
      path: '/auth',
    });
    // Возвращаем только access токен в ответе
    const { refresh_token, ...accessTokenResponse } = result;
    return accessTokenResponse;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Res({ passthrough: true }) response: Response, @Req() req: any) {
    const refreshToken = req.cookies?.refresh_token;

    // Устанавливаем новый refresh токен в cookie
    response.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: parseInt(process.env.REFRESH_TOKEN_EXPIRATION || '7') * 24 * 60 * 60 * 1000,
      path: '/auth',
    });

    const result = await this.authService.refreshAccessToken(refreshToken);
    return {
      access_token: result.access_token,
      token_type: 'Bearer',
      expires_in: '1h',
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Body() body: { refresh_token?: string },
    @Res({ passthrough: true }) response: Response,
  ) {
    // Если refresh токен передан — отменяем его в БД
    if (body?.refresh_token) {
      await this.authService.logoutRefreshToken(body.refresh_token);
    }

    // Очищаем cookie
    response.clearCookie('refresh_token', {
      path: '/auth',
    });

    return { message: 'Успешный выход' };
  }

  @Get('me')
  async getMe(@CurrentUser() user: any) {
    if (!user || !user.userId) {
      this.logger.error(`User not found in request!`);
      throw new UnauthorizedException('Пользователь не найден в запросе');
    }

    this.logger.log(`Successfully authenticated user:`, {
      userId: user.userId,
      username: user.username,
    });
    return {
      id: user.userId,
      username: user.username,
      email: user.email,
      role: user.role,
    };
  }
}
