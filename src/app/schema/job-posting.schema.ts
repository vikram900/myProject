import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum JobPostingStatus {
  OPEN = 'Open',
  CLOSED = 'Closed',
  DRAFT = 'Draft',
}

export enum EmploymentType {
  FULL_TIME = 'Full-time',
  PART_TIME = 'Part-time',
  CONTRACT = 'Contract',
  TEMPORARY = 'Temporary',
  INTERNSHIP = 'Internship',
}

export type JobPostingDocument = JobPosting & Document;

@Schema({ timestamps: true })
export class JobPosting {
  @Prop({ required: true })
  organizationId: string;

  @Prop({ required: true })
  jobTitle: string;

  @Prop({ required: true })
  departmentId: string;

  @Prop({ required: true, enum: EmploymentType })
  employmentType: EmploymentType;

  @Prop({ required: false })
  location?: string;

  @Prop({ required: false })
  salaryRange?: string;

  @Prop({ required: false, type: Date })
  applicationDeadline?: Date;

  @Prop({ required: false, default: 1 })
  numberOfPositions: number;

  @Prop({ required: false })
  jobDescription?: string;

  @Prop({ required: false })
  requirements?: string;

  @Prop({ required: false, default: JobPostingStatus.OPEN, enum: JobPostingStatus })
  status: JobPostingStatus;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const JobPostingSchema = SchemaFactory.createForClass(JobPosting);

JobPostingSchema.index({ organizationId: 1, isDeleted: 1 });
JobPostingSchema.index({ organizationId: 1, status: 1, isDeleted: 1 });
