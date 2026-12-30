import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class LeaveTypeBalance {
  @Prop({ required: true, default: 0 })
  used: number;

  @Prop({ required: true, default: 0 })
  total: number;
}

export const LeaveTypeBalanceSchema = SchemaFactory.createForClass(LeaveTypeBalance);

export type LeaveBalanceDocument = LeaveBalance & Document;

@Schema({ timestamps: true })
export class LeaveBalance {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: true })
  organizationId: string;

  @Prop({ required: true })
  year: number;

  @Prop({ type: LeaveTypeBalanceSchema, required: true, default: () => ({ used: 0, total: 10 }) })
  sick: LeaveTypeBalance;

  @Prop({ type: LeaveTypeBalanceSchema, required: true, default: () => ({ used: 0, total: 20 }) })
  vacation: LeaveTypeBalance;

  @Prop({ type: LeaveTypeBalanceSchema, required: true, default: () => ({ used: 0, total: 5 }) })
  personal: LeaveTypeBalance;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const LeaveBalanceSchema = SchemaFactory.createForClass(LeaveBalance);

LeaveBalanceSchema.index({ employeeId: 1, year: 1, organizationId: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
LeaveBalanceSchema.index({ organizationId: 1, year: 1, isDeleted: 1 });
