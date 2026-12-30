import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EmployeeExperienceDocument = EmployeeExperience & Document;

@Schema({ timestamps: true })
export class EmployeeExperience {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: false })
  organizationId?: string;

  @Prop({ required: false })
  companyName?: string;

  @Prop({ required: false })
  position?: string;

  @Prop({ required: false })
  startDate?: Date;

  @Prop({ required: false })
  endDate?: Date;

  @Prop({ required: false })
  description?: string;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const EmployeeExperienceSchema = SchemaFactory.createForClass(EmployeeExperience);

// Index for faster queries
EmployeeExperienceSchema.index({ employeeId: 1, isDeleted: 1 });
EmployeeExperienceSchema.index({ organizationId: 1, isDeleted: 1 });
