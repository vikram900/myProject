import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum LeaveType {
  SICK = 'SICK',
  VACATION = 'VACATION',
  PERSONAL = 'PERSONAL',
}

export enum LeaveRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export type LeaveRequestDocument = LeaveRequest & Document;

@Schema({ timestamps: true })
export class LeaveRequest {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: true })
  organizationId: string;

  @Prop({ required: true, enum: LeaveType })
  leaveType: LeaveType;

  @Prop({ required: true, type: Date })
  startDate: Date;

  @Prop({ required: true, type: Date })
  endDate: Date;

  @Prop({ required: true })
  days: number;

  @Prop({ required: false })
  reason?: string;

  @Prop({ required: true, enum: LeaveRequestStatus, default: LeaveRequestStatus.PENDING })
  status: LeaveRequestStatus;

  @Prop({ required: false })
  approvedBy?: string;

  @Prop({ required: false })
  rejectedAt?: Date;

  @Prop({ required: false })
  remarks?: string;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const LeaveRequestSchema = SchemaFactory.createForClass(LeaveRequest);

LeaveRequestSchema.index({ employeeId: 1, isDeleted: 1 });
LeaveRequestSchema.index({ organizationId: 1, status: 1, isDeleted: 1 });
LeaveRequestSchema.index({ organizationId: 1, startDate: 1, endDate: 1 });
