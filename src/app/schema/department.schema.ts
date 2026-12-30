import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum DepartmentStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export type DepartmentDocument = Department & Document;

@Schema({})
export class Department {
  @Prop({ required: true})
  departmentId: string;

  @Prop({ required: true })
  name: string;
  @Prop({ required: false ,default:false})
  isCustomized: boolean;

  @Prop({ required: false,default:null})
  organizationId: string;

  @Prop({ required: false, default: DepartmentStatus.ACTIVE })
  status?: DepartmentStatus;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
  @Prop({ required: false, default: Date.now })
  createdOn: Date;

  @Prop({ required: false, default: Date.now })
  modifiedOn: Date;
}

export const DepartmentSchema = SchemaFactory.createForClass(Department);
