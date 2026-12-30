import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum ContractStatus {
  DRAFT = 'DRAFT',
  PENDING_SIGNATURE = 'PENDING_SIGNATURE',
  SIGNED = 'SIGNED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
}

export type EmployeeContractDocument = EmployeeContract & Document;

@Schema({ timestamps: true })
export class EmployeeContract {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: false })
  organizationId?: string;

  @Prop({ required: false })
  contractUrl?: string; // PDF URL (S3/Cloudinary)

  @Prop({ required: false })
  contractText?: string; // Raw contract text (for preview)

  @Prop({ required: false })
  signedAt?: Date; // When employee signed

  @Prop({ required: false })
  signatureUrl?: string; // Signature image URL (S3/Cloudinary) or base64

  @Prop({ required: false })
  signatureBase64?: string; // Alternative: base64 signature

  @Prop({ 
    required: false, 
    enum: ContractStatus, 
    default: ContractStatus.DRAFT 
  })
  status: ContractStatus;

  @Prop({ required: false })
  signedBy?: string; // Employee name who signed

  @Prop({ required: false })
  remarks?: string; // Any additional notes

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const EmployeeContractSchema = SchemaFactory.createForClass(EmployeeContract);

// Index for faster queries
EmployeeContractSchema.index({ employeeId: 1, isDeleted: 1 });
EmployeeContractSchema.index({ employeeId: 1, status: 1 });
EmployeeContractSchema.index({ organizationId: 1, isDeleted: 1 });
