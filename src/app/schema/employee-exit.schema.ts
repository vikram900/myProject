import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ExitType {
  RESIGNATION = 'resignation',
  TERMINATION = 'termination',
  ABSCONDING = 'absconding',
}

export enum ExitStatus {
  INITIATED = 'initiated',
  APPROVAL_PENDING = 'approval_pending',
  APPROVED = 'approved',
  REJECTED = 'rejected', // HR rejects resignation (vs CANCELLED which is withdrawal)
  NOTICE_RUNNING = 'notice_running',
  CLEARANCE_IN_PROGRESS = 'clearance_in_progress',
  FNF_IN_PROGRESS = 'fnf_in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export type EmployeeExitDocument = EmployeeExit & Document;

@Schema()
export class EmployeeExit {
  @Prop({ required: true })
  exitId: string;

  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: true })
  organizationId: string;

  @Prop({ enum: ExitType, required: true })
  exitType: ExitType;

  @Prop({ enum: ExitStatus, default: ExitStatus.INITIATED })
  status: ExitStatus;

  @Prop()
  reason: string;

  @Prop()
  initiatedBy: string;

  @Prop()
  resignationDate: Date;

  @Prop()
  noticeStartDate: Date;

  @Prop()
  lastWorkingDate: Date;

  @Prop({ default: false })
  noticeRequired: boolean;

  @Prop({ default: false })
  noticeBuyout: boolean;

  @Prop()
  buyoutAmount: number;

  @Prop({ default: false })
  immediateExit: boolean;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ default: Date.now })
  createdOn: Date;

  @Prop({ default: Date.now })
  modifiedOn: Date;
}

export const EmployeeExitSchema = SchemaFactory.createForClass(EmployeeExit);

EmployeeExitSchema.index({ exitId: 1 }, { unique: true });
EmployeeExitSchema.index({ employeeId: 1 });
EmployeeExitSchema.index({ organizationId: 1 });
EmployeeExitSchema.index({ exitType: 1 });
EmployeeExitSchema.index({ status: 1 });
