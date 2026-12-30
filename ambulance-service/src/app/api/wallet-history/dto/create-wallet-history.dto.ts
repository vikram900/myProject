import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, Min } from 'class-validator';
import { ActionType, ValueType } from 'src/app/schema/wallet-history.schema';

export class CreateWalletHistoryDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ enum: ActionType })
  @IsEnum(ActionType)
  @IsNotEmpty()
  actionType: ActionType;

  @ApiProperty({ enum: ValueType })
  @IsEnum(ValueType)
  @IsNotEmpty()
  valueType: ValueType;

  @ApiProperty()
  @IsNumber()
  @Min(0.01, { message: 'Wallet value must be greater than 0' })
  walletValue: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  reference?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  orderId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  dateTime?: Date;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  closingBalance: number;
}

