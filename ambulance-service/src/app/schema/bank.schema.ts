import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BankDocument = Bank & Document;

@Schema({ timestamps: true })
export class Bank {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  accountHolderName: string;

  @Prop({ required: true })
  bankName: string;

  @Prop({ required: true })
  accountNumber: string;

  @Prop({ required: true })
  ifscCode: string;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const BankSchema = SchemaFactory.createForClass(Bank);

BankSchema.index({ userId: 1 });
BankSchema.index({ accountNumber: 1 });

