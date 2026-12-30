import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ApprovalRole {
  MANAGER = 'manager',
  HR = 'hr',
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export type ExitApprovalDocument = ExitApproval & Document;

@Schema()
export class ExitApproval {
  @Prop({ required: true })
  exitId: string;

  /** EmployeeRole.roleId (string). Populate manually in service by roleId. */
  @Prop({ required: true })
  roleId: string;

  /** Role name at seed time (e.g. manager, hr) for validation without lookup. */
  @Prop()
  roleName: string;

  @Prop({ enum: ApprovalStatus, default: ApprovalStatus.PENDING })
  status: ApprovalStatus;

  @Prop()
  approvedBy: string;

  @Prop()
  comments: string;

  @Prop()
  approvedOn: Date;
}

export const ExitApprovalSchema = SchemaFactory.createForClass(ExitApproval);

ExitApprovalSchema.index({ exitId: 1, roleId: 1 }, { unique: true });
