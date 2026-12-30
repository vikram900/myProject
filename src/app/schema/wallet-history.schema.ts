import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WalletHistoryDocument = WalletHistory & Document;

export enum ActionType {
  CREDIT = 'credit',
  DEBIT = 'debit',
}

export enum ValueType {
  ORDER = 'order',
  REFUND = 'refund',
  ADMIN_ADD = 'admin_add',
  ADMIN_DEDUCT = 'admin_deduct',
  WITHDRAW = 'withdraw',
  DEPOSIT = 'deposit',
  PAYMENT = 'Payment',
}

@Schema({ timestamps: true })
export class WalletHistory {
  @Prop({ required: true })
  userId: string;

  @Prop({
    required: true,
    enum: ActionType,
  })
  actionType: ActionType;

  @Prop({
    required: true,
    enum: ValueType,
  })
  valueType: ValueType;

  @Prop({ required: true, type: Number })
  walletValue: number;

  @Prop({ required: false })
  
  reference?: string;

  @Prop({ required: false })
  orderId?: string;

  @Prop({ required: false })
  description?: string;

  @Prop({ required: true, type: Date, default: Date.now })
  dateTime: Date;

  @Prop({ required: true, type: Number })
  closingBalance: number;
}

export const WalletHistorySchema = SchemaFactory.createForClass(WalletHistory);

WalletHistorySchema.index({ userId: 1 });
WalletHistorySchema.index({ dateTime: -1 });
WalletHistorySchema.index({ userId: 1, dateTime: -1 });

