import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { OtpService } from './otp.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly otpService: OtpService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const phone = request.headers['phone'];
    if (!phone || !this.otpService.isVerified(phone)) {
      throw new UnauthorizedException('Please verify your OTP first');
    }
    return true;
  }
}