import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum AttendanceStatus {
  PRESENT = 'PRESENT',
  LATE = 'LATE',
  ABSENT = 'ABSENT',
  LEAVE = 'LEAVE',
}

export type AttendanceDocument = Attendance & Document;

@Schema({ timestamps: true })
export class Attendance {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: true })
  organizationId: string;

  @Prop({ required: true, type: Date })
  date: Date;

  @Prop({ required: false })
  checkIn?: string;

  @Prop({ required: false })
  checkOut?: string;

  @Prop({ required: false })
  workHours?: number;

  @Prop({ required: true, enum: AttendanceStatus, default: AttendanceStatus.PRESENT })
  status: AttendanceStatus;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const AttendanceSchema = SchemaFactory.createForClass(Attendance);

AttendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
AttendanceSchema.index({ organizationId: 1, date: 1, isDeleted: 1 });
AttendanceSchema.index({ organizationId: 1, status: 1, isDeleted: 1 });
