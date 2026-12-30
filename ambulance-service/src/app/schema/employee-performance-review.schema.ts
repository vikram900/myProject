import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ReviewStatus {
  SCHEDULED = 'Scheduled',
  COMPLETED = 'Completed',
}

@Schema({ _id: false })
export class MetricScore {
  @Prop({ required: true })
  metricId: string;

  @Prop({ required: true, min: 0, max: 100 })
  value: number;
}

export const MetricScoreSchema = SchemaFactory.createForClass(MetricScore);

export type EmployeePerformanceReviewDocument = EmployeePerformanceReview & Document;

@Schema({ timestamps: true })
export class EmployeePerformanceReview {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: false })
  organizationId?: string;

  @Prop({ required: true, example: 'Q3 2025' })
  reviewPeriod: string;

  @Prop({ required: true })
  reviewerId: string;

  @Prop({ required: true })
  reviewerName: string;

  /** Overall rating 1-5 (e.g. 4.8) */
  @Prop({ required: false, min: 0, max: 5 })
  rating?: number;

  @Prop({ type: [String], default: [] })
  goals: string[];

  @Prop({ required: true })
  reviewDate: Date;

  @Prop({ required: true, enum: ReviewStatus, default: ReviewStatus.SCHEDULED })
  status: ReviewStatus;

  /** Metric scores from master (preferred); dashboard aggregates by metricId */
  @Prop({ type: [MetricScoreSchema], default: [] })
  metricScores: MetricScore[];

  /** @deprecated Use metricScores; kept for backward compatibility */
  @Prop({ required: false, min: 0, max: 100 })
  patientSatisfaction?: number;

  @Prop({ required: false, min: 0, max: 100 })
  taskCompletionRate?: number;

  @Prop({ required: false, min: 0, max: 100 })
  teamCollaboration?: number;

  @Prop({ required: false, min: 0, max: 100 })
  professionalDevelopment?: number;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const EmployeePerformanceReviewSchema = SchemaFactory.createForClass(EmployeePerformanceReview);

EmployeePerformanceReviewSchema.index({ organizationId: 1, isDeleted: 1 });
EmployeePerformanceReviewSchema.index({ employeeId: 1, reviewPeriod: 1 });
EmployeePerformanceReviewSchema.index({ status: 1, reviewDate: -1 });
