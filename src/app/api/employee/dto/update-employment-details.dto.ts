import { IsString, IsOptional, IsEnum, IsDateString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EmploymentType } from 'src/app/schema/employee.schema';

export class UpdateEmploymentDetailsDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  empCode?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  employeeRoleId?: string;

  @ApiProperty({ enum: EmploymentType, required: false })
  @IsOptional()
  @IsEnum(EmploymentType)
  employmentType?: EmploymentType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  joinDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  basicSalary?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reportingManager?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  workLocation?: string;
}
