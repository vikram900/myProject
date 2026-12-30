import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Matches } from 'class-validator';

export class TranscriptionStartDto {
  @ApiProperty({ example: 'channel1' })
  @IsString()
  channelName: string;

  @ApiProperty({ required: false, default: 'en-US', example: 'en-US' })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z]{2}-[A-Z]{2}$/, { message: 'Language must be xx-XX (e.g. en-US)' })
  language?: string = 'en-US';

  @ApiProperty({ required: false })
  @IsOptional()
  uid?: number;
}
