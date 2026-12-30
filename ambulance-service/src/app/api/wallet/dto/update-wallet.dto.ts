import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateWalletDto {
  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  @Min(0)
  balance?: number;
}

