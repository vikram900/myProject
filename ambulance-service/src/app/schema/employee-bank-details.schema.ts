import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { AccountType } from './employee.schema';

export type EmployeeBankDetailsDocument = EmployeeBankDetails & Document;

@Schema({ timestamps: true })
export class EmployeeBankDetails {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: false })
  organizationId?: string;

  @Prop({ required: false })
  bankName?: string;

  @Prop({ required: false, type: String, enum: AccountType })
  accountType?: AccountType;

  @Prop({ required: false })
  accountNumber?: string;

  @Prop({ required: false })
  routingNumber?: string;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const EmployeeBankDetailsSchema = SchemaFactory.createForClass(EmployeeBankDetails);

EmployeeBankDetailsSchema.index({ employeeId: 1, isDeleted: 1 });
EmployeeBankDetailsSchema.index(
  { employeeId: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false } },
);
EmployeeBankDetailsSchema.index({ organizationId: 1, isDeleted: 1 });
