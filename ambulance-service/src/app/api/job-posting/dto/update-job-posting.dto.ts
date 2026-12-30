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

export class UpdateJobPostingDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  jobTitle?: string;

  @ApiProperty({ required: false, description: 'Department ID reference' })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiProperty({ required: false, enum: EmploymentType })
  @IsOptional()
  @IsEnum(EmploymentType)
  employmentType?: EmploymentType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  salaryRange?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  applicationDeadline?: string;

  @ApiProperty({ required: false })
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
