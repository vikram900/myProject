import { IsString, IsOptional, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AttendanceStatus } from 'src/app/schema/attendance.schema';

export class AttendanceImportItemDto {
  @ApiProperty()
  @IsString()
  employeeId: string;

  @ApiProperty()
  @IsString()
  date: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  checkIn?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  checkOut?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  workHours?: number;

  @ApiProperty({ enum: AttendanceStatus })
  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;
}

export class ImportAttendanceDto {
  @ApiProperty({ required: true })
  @IsString()
  organizationId: string;

  @ApiProperty({ type: [AttendanceImportItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttendanceImportItemDto)
  records: AttendanceImportItemDto[];
}
