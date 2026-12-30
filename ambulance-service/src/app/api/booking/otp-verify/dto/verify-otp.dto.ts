import { IsNotEmpty, IsString, Matches, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyOtpDto {
  @IsNotEmpty()
  @IsString()
  @Matches(/^\+\d{1,15}$/, {
    message: 'Phone number must be in international format (e.g., +1234567890)',
  })
  @ApiProperty({
    example: '+1234567890',
    description: 'Phone number in international format',
  })
  phone: string;

  @IsNotEmpty()
  @IsString()
  @Length(6, 6, { message: 'OTP must be exactly 6 digits' })
  @ApiProperty({
    example: '123456',
    description: '6-digit OTP',
  })
  otp: string;
}