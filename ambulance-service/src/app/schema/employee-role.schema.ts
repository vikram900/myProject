import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum EmployeeRoleStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export type EmployeeRoleDocument = EmployeeRole & Document;

@Schema({})
export class EmployeeRole {
  @Prop({ required: true })
  roleId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: false, default: EmployeeRoleStatus.ACTIVE })
  status?: EmployeeRoleStatus;

  @Prop({ required: false, default: false })
  isDeleted: boolean;

  @Prop({ required: false, default: Date.now })
  createdOn: Date;

  @Prop({ required: false, default: Date.now })
  modifiedOn: Date;
  @Prop({ required: false ,default:false})
  isCustomized: boolean;

  @Prop({ required: false,default:null})
  organizationId: string;
}

export const EmployeeRoleSchema = SchemaFactory.createForClass(EmployeeRole);
