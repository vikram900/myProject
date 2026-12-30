import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WalletWithdrawalDocument = WalletWithdrawal & Document;

export enum WithdrawalStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Schema({ timestamps: true })
export class WalletWithdrawal {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  bankId: string;

  @Prop({ required: true, type: Number })
  amount: number;

  @Prop({
    required: true,
    enum: WithdrawalStatus,
    default: WithdrawalStatus.PENDING,
  })
  status: WithdrawalStatus;

  @Prop({ required: false })
  reference?: string;

  @Prop({ required: true, type: Date, default: Date.now })
  dateTime: Date;

  @Prop({ required: false, type: Date })
  processedTime?: Date;

  @Prop({ required: false })
  remarks?: string;
}

export const WalletWithdrawalSchema = SchemaFactory.createForClass(WalletWithdrawal);

WalletWithdrawalSchema.index({ userId: 1 });
WalletWithdrawalSchema.index({ status: 1 });
WalletWithdrawalSchema.index({ dateTime: -1 });
WalletWithdrawalSchema.index({ userId: 1, dateTime: -1 });

