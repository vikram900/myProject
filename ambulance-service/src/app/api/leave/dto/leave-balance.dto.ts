import { IsString, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SetLeaveBalanceDto {
  @ApiProperty({ required: true })
  @IsString()
  employeeId: string;

  @ApiProperty({ required: true })
  @IsString()
  organizationId: string;

  @ApiProperty({ required: true, example: 2026 })
  @IsNumber()
  year: number;

  @ApiProperty({ required: false })
  @IsOptional()
  sickTotal?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  vacationTotal?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  personalTotal?: number;
}
