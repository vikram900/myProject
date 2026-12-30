import { IsString, IsEnum, IsDateString, IsNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { LeaveType } from 'src/app/schema/leave-request.schema';

export class CreateLeaveRequestDto {
  @ApiProperty({ required: true, example: 'EMP002' })
  @IsString()
  employeeId: string;

  @ApiProperty({ required: true, example: 'ORG001' })
  @IsString()
  organizationId: string;

  @ApiProperty({ enum: LeaveType })
  @IsEnum(LeaveType)
  leaveType: LeaveType;

  @ApiProperty({ example: '2026-02-05' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-02-07' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ example: 3 })
  @IsNumber()
  days: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}
