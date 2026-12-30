import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ExitStatus } from 'src/app/schema/employee-exit.schema';
import { ApprovalStatus } from 'src/app/schema/exit-approval.schema';

export class ApprovalUpdateDto {
  @ApiProperty({ example: '697d8c5b76519c6eb49ef565', description: 'Employee ID of the approver (must be HR or Manager per exit type)' })
  @IsString()
  employeeId: string;

  @ApiProperty({ enum: ApprovalStatus })
  @IsEnum(ApprovalStatus)
  status: ApprovalStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  comments?: string;
}

export class NoticeUpdateDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  noticeStartDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  lastWorkingDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  noticeRequired?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  noticeBuyout?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  buyoutAmount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  immediateExit?: boolean;
}

export class ClearanceUpdateDto {
  @ApiProperty({ example: 'dept_xxx', description: 'Department departmentId' })
  @IsString()
  departmentId: string;

  @ApiProperty()
  @IsBoolean()
  cleared: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class FnfUpdateDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  salaryTillLWD?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  leaveEncashment?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  bonus?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  deductions?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  noticeRecovery?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  assetRecovery?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  netPayable?: number;
}

export class TransitionEmployeeExitDto {
  @ApiProperty({ enum: ExitStatus })
  @IsEnum(ExitStatus)
  nextStatus: ExitStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remarks?: string;

  @ApiProperty({ required: false, type: [ApprovalUpdateDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ApprovalUpdateDto)
  approvalUpdates?: ApprovalUpdateDto[];

  @ApiProperty({ required: false, type: NoticeUpdateDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => NoticeUpdateDto)
  notice?: NoticeUpdateDto;

  @ApiProperty({ required: false, type: [ClearanceUpdateDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ClearanceUpdateDto)
  clearanceUpdates?: ClearanceUpdateDto[];

  @ApiProperty({ required: false, type: FnfUpdateDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => FnfUpdateDto)
  fnf?: FnfUpdateDto;
}
