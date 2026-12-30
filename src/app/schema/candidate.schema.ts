import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum CandidateStatus {
  NEW = 'New',
  SCREENING = 'Screening',
  INTERVIEW = 'Interview',
  OFFER = 'Offer',
  HIRED = 'Hired',
  REJECTED = 'Rejected',
}

export type CandidateDocument = Candidate & Document;

@Schema({ timestamps: true })
export class Candidate {
  @Prop({ required: true })
  organizationId: string;

  @Prop({ required: true })
  jobPostingId: string;

  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: false })
  phone?: string;

  @Prop({ required: false, type: Date })
  appliedDate: Date;

  @Prop({ required: false })
  experienceYears?: number;

  @Prop({ required: false })
  resumeUrl?: string;

  @Prop({ required: false })
  coverLetter?: string;

  @Prop({ required: false, default: CandidateStatus.NEW, enum: CandidateStatus })
  status: CandidateStatus;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const CandidateSchema = SchemaFactory.createForClass(Candidate);

CandidateSchema.index({ organizationId: 1, isDeleted: 1 });
CandidateSchema.index({ organizationId: 1, jobPostingId: 1, isDeleted: 1 });
CandidateSchema.index({ organizationId: 1, status: 1, isDeleted: 1 });
