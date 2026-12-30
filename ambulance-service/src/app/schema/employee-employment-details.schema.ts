import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { EmploymentType } from './employee.schema';

export type EmployeeEmploymentDetailsDocument = EmployeeEmploymentDetails & Document;

@Schema({ timestamps: true })
export class EmployeeEmploymentDetails {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: false })
  organizationId?: string;

  @Prop({ required: false })
  empCode?: string;

  @Prop({ required: false })
  departmentId?: string;

  @Prop({ required: false })
  employeeRoleId?: string;

  @Prop({ required: false, type: String, enum: EmploymentType })
  employmentType?: EmploymentType;

  @Prop({ required: false })
  joinDate?: Date;

  @Prop({ required: false })
  basicSalary?: number;

  @Prop({ required: false })
  reportingManager?: string;

  @Prop({ required: false })
  workLocation?: string;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const EmployeeEmploymentDetailsSchema = SchemaFactory.createForClass(EmployeeEmploymentDetails);

// Index for faster queries
EmployeeEmploymentDetailsSchema.index({ employeeId: 1, isDeleted: 1 });
EmployeeEmploymentDetailsSchema.index({ employeeId: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
EmployeeEmploymentDetailsSchema.index({ organizationId: 1, isDeleted: 1 });
