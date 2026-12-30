import {
  IsString,
  IsEnum,
  IsOptional,
  IsInt,
  Min,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  EmploymentType,
  JobPostingStatus,
} from 'src/app/schema/job-posting.schema';

export class CreateJobPostingDto {
  @ApiProperty({ required: true, example: 'ORG001' })
  @IsString()
  organizationId: string;

  @ApiProperty({ required: true, example: 'Registered Nurse' })
  @IsString()
  jobTitle: string;

  @ApiProperty({ required: true, example: 'dept-id-123', description: 'Department ID reference' })
  @IsString()
  departmentId: string;

  @ApiProperty({ required: true, enum: EmploymentType })
  @IsEnum(EmploymentType)
  employmentType: EmploymentType;

  @ApiProperty({ required: false, example: 'Main Clinic' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ required: false, example: '$55,000 - $70,000' })
  @IsOptional()
  @IsString()
  salaryRange?: string;

  @ApiProperty({ required: false, example: '2025-11-25' })
  @IsOptional()
  @IsDateString()
  applicationDeadline?: string;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  numberOfPositions?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  jobDescription?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  requirements?: string;

  @ApiProperty({ required: false, enum: JobPostingStatus })
  @IsOptional()
  @IsEnum(JobPostingStatus)
  status?: JobPostingStatus;
}
