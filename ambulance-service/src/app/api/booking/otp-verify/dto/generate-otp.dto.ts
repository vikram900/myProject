import { IsNotEmpty, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerateOtpDto {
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
}