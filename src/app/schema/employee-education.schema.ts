import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EmployeeEducationDocument = EmployeeEducation & Document;

@Schema({ timestamps: true })
export class EmployeeEducation {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: false })
  organizationId?: string;

  @Prop({ required: false })
  degree?: string;

  @Prop({ required: false })
  institution?: string;

  @Prop({ required: false })
  fieldOfStudy?: string;

  @Prop({ required: false })
  startDate?: Date;

  @Prop({ required: false })
  endDate?: Date;

  @Prop({ required: false })
  grade?: string;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const EmployeeEducationSchema = SchemaFactory.createForClass(EmployeeEducation);

// Index for faster queries
EmployeeEducationSchema.index({ employeeId: 1, isDeleted: 1 });
EmployeeEducationSchema.index({ organizationId: 1, isDeleted: 1 });
