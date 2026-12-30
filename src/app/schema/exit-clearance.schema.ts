import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ClearanceDepartment {
  IT = 'it',
  ADMIN = 'admin',
  FINANCE = 'finance',
  MANAGER = 'manager',
}

export type ExitClearanceDocument = ExitClearance & Document;

@Schema()
export class ExitClearance {
  @Prop({ required: true })
  exitId: string;

  /** Department.departmentId (string). Populate manually in service by departmentId. */
  @Prop({ required: true })
  departmentId: string;

  @Prop({ default: false })
  cleared: boolean;

  @Prop()
  remarks: string;

  @Prop()
  clearedBy: string;

  @Prop()
  clearedOn: Date;
}

export const ExitClearanceSchema = SchemaFactory.createForClass(ExitClearance);

ExitClearanceSchema.index({ exitId: 1, departmentId: 1 }, { unique: true });
