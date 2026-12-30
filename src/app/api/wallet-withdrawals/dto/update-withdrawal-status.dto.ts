import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { WithdrawalStatus } from 'src/app/schema/wallet-withdrawals.schema';

export class UpdateWithdrawalStatusDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  withdrawalId: string;

  @ApiProperty({ enum: WithdrawalStatus })
  @IsEnum(WithdrawalStatus)
  @IsNotEmpty()
  status: WithdrawalStatus;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  reference?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  remarks?: string;
}

