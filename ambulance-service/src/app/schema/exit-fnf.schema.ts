import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ExitFNFDocument = ExitFNF & Document;

@Schema()
export class ExitFNF {
  @Prop({ required: true })
  exitId: string;

  @Prop()
  salaryTillLWD: number;

  @Prop()
  leaveEncashment: number;

  @Prop()
  bonus: number;

  @Prop()
  deductions: number;

  @Prop()
  noticeRecovery: number;

  @Prop()
  assetRecovery: number;

  @Prop()
  netPayable: number;

  @Prop()
  processedBy: string;

  @Prop()
  processedOn: Date;
}

export const ExitFNFSchema = SchemaFactory.createForClass(ExitFNF);

ExitFNFSchema.index({ exitId: 1 }, { unique: true });
