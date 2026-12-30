import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { DocumentFor } from './required-document.schema';

export enum UploadedDocumentStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Schema()
export class UploadedDocument {
  @Prop()
  uploadedDocumentId: string;

  @Prop({ type: String, enum: DocumentFor, required: true })
  ownerType: DocumentFor;

  @Prop({ required: true })
  ownerId: string;

  @Prop({ required: false })
  requiredDocumentId?: string;

  @Prop({ required: true })
  documentName: string;

  @Prop({ required: true })
  documentImage: string;

  @Prop({ required: false })
  documentImageBack?: string;

  @Prop({ default: false })
  isRenewable: boolean;

  @Prop({ type: Date, required: false })
  expiryDate?: Date;

  @Prop({
    type: String,
    enum: UploadedDocumentStatus,
    default: UploadedDocumentStatus.PENDING,
  })
  status: UploadedDocumentStatus;

  @Prop({ required: false, default: '' })
  reason?: string;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ type: Date })
  createdOn: Date;

  @Prop({ type: Date })
  modifiedOn: Date;
}

export const UploadedDocumentSchema = SchemaFactory.createForClass(UploadedDocument);
export type UploadedDocumentSchemaType = HydratedDocument<UploadedDocument>;

UploadedDocumentSchema.index({ uploadedDocumentId: 1 });
UploadedDocumentSchema.index({ ownerType: 1, ownerId: 1, status: 1 });
UploadedDocumentSchema.index(
  { ownerType: 1, ownerId: 1, requiredDocumentId: 1, isDeleted: 1 },
  { unique: true, sparse: true },
);
