import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum DocumentType {
  RESUME_CV = 'Resume/CV',
  ID_PROOF = 'ID Proof',
  ADDRESS_PROOF = 'Address Proof',
  EDUCATIONAL_CERTIFICATES = 'Educational Certificates',
  PROFESSIONAL_LICENSE = 'Professional License',
  PREVIOUS_EMPLOYMENT_LETTER = 'Previous Employment Letter',
  MEDICAL_CERTIFICATE = 'Medical Certificate',
  BACKGROUND_CHECK = 'Background Check',
  OTHER = 'Other',
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

export type EmployeeDocumentDocument = EmployeeDocument & Document;

@Schema({ timestamps: true })
export class EmployeeDocument {
  @Prop({ required: true })
  employeeId: string;

  @Prop({ required: false })
  organizationId?: string;

  @Prop({ required: true, enum: DocumentType })
  documentType: DocumentType;

  @Prop({ required: true })
  fileName: string;

  @Prop({ required: true })
  fileUrl: string;

  @Prop({ required: false })
  fileSize?: number;

  @Prop({ required: false })
  mimeType?: string;

  @Prop({ required: false })
  description?: string;

  @Prop({ required: false, default: false })
  isRequired: boolean;

  @Prop({ 
    required: false, 
    enum: DocumentStatus, 
    default: DocumentStatus.PENDING 
  })
  status: DocumentStatus;

  @Prop({ required: false })
  remarks?: string;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const EmployeeDocumentSchema = SchemaFactory.createForClass(EmployeeDocument);

EmployeeDocumentSchema.index({ employeeId: 1, isDeleted: 1 });
EmployeeDocumentSchema.index({ organizationId: 1, isDeleted: 1 });

