import { Controller, Post, Body, HttpCode, HttpStatus, Req } from '@nestjs/common';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from '../operator/dto';
import { LoginOtpVerifyDto, sendLoginOtp, SocialLoginDto, ForgotPasswordDto, ResetPasswordDto } from './dto';
import { Request } from 'express';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }


  @Post('/login')
  @HttpCode(HttpStatus.OK)
  @ApiBody({
    description: 'Unified login for both operators and drivers',
    type: LoginDto,
  })
  async login(@Body() model: LoginDto, @Req() req: Request) {
    try {
      return await this.authService.unifiedLogin(model);
    } catch (error) {
      throw error;
    }
  }

  @Post('/login/otp')
  @HttpCode(HttpStatus.OK)
  async sendLoginOtp(@Body() model: sendLoginOtp) {
    return this.authService.sendLoginOtp(model);
  }

  @Post('/login/verify')
  @HttpCode(HttpStatus.OK)
  async verifyLoginOtp(@Body() model: LoginOtpVerifyDto) {
    return this.authService.verifyOtp(model);
  }

  @Post('/social-login')
  @HttpCode(HttpStatus.OK)
  async socialLogin(@Body() body: SocialLoginDto) {
    return this.authService.socialLogin(body);
  }

  @Post('/forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiBody({
    description: 'Send OTP for password reset',
    type: ForgotPasswordDto,
  })
  async forgotPassword(@Body() model: ForgotPasswordDto) {
    return this.authService.forgotPassword(model);
  }

  @Post('/reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiBody({
    description: 'Reset password with OTP verification',
    type: ResetPasswordDto,
  })
  async resetPassword(@Body() model: ResetPasswordDto) {
    return this.authService.resetPassword(model);
  }

}
