import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ExitStatus } from './employee-exit.schema';

export type ExitActivityLogDocument = ExitActivityLog & Document;

@Schema()
export class ExitActivityLog {
  @Prop({ required: true })
  exitId: string;

  @Prop({ required: true })
  organizationId: string;

  @Prop({ type: String, enum: ExitStatus, required: true })
  oldStatus: ExitStatus;

  @Prop({ type: String, enum: ExitStatus, required: true })
  newStatus: ExitStatus;

  @Prop()
  changedBy: string;

  @Prop({ default: Date.now })
  changedOn: Date;

  @Prop()
  remarks?: string;
}

export const ExitActivityLogSchema = SchemaFactory.createForClass(ExitActivityLog);

ExitActivityLogSchema.index({ exitId: 1, changedOn: -1 });
