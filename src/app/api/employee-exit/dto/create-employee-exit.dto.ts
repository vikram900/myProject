import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ExitType } from 'src/app/schema/employee-exit.schema';

export class CreateEmployeeExitDto {
  @ApiProperty({ example: 'EMP001' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ enum: ExitType, example: ExitType.TERMINATION })
  @IsEnum(ExitType)
  exitType: ExitType;

  @ApiProperty({ example: 'Policy violation / disciplinary reason' })
  @IsString()
  @IsNotEmpty()
  reason: string;

  /** Who initiated this exit. For termination/absconding send HR (or initiator) user id from frontend. For resignation, employeeId is used as initiatedBy. */
  @ApiProperty({ required: false, example: 'usr_xxx' })
  @IsOptional()
  @IsString()
  initiatedBy?: string;

  @ApiProperty({ required: false, example: '2026-02-10T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  resignationDate?: string;

  @ApiProperty({ required: false, example: '2026-02-15T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  noticeStartDate?: string;

  @ApiProperty({ required: false, example: '2026-03-15T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  lastWorkingDate?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  noticeRequired?: boolean;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  noticeBuyout?: boolean;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsNumber()
  buyoutAmount?: number;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  immediateExit?: boolean;
}
