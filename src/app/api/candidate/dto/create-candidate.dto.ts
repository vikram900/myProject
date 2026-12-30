import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  IsInt,
  Min,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CandidateStatus } from 'src/app/schema/candidate.schema';

export class CreateCandidateDto {
  @ApiProperty({ required: true, example: 'ORG001' })
  @IsString()
  organizationId: string;

  @ApiProperty({ required: true, example: 'job-posting-id-here' })
  @IsString()
  jobPostingId: string;

  @ApiProperty({ required: true, example: 'Jennifer Martinez' })
  @IsString()
  fullName: string;

  @ApiProperty({ required: true, example: 'jmartinez@email.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false, example: '2025-11-01' })
  @IsOptional()
  @IsDateString()
  appliedDate?: string;

  @ApiProperty({ required: false, example: 5 })
  @IsOptional()
  @IsInt()
  @Min(0)
  experienceYears?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  resumeUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  coverLetter?: string;

  @ApiProperty({ required: false, enum: CandidateStatus })
  @IsOptional()
  @IsEnum(CandidateStatus)
  status?: CandidateStatus;
}
