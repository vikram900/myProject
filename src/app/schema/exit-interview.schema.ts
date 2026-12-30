import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ExitInterviewDocument = ExitInterview & Document;

@Schema()
export class ExitInterview {
  @Prop({ required: true })
  exitId: string;

  @Prop()
  feedback: string;

  @Prop()
  rating: number;

  @Prop()
  conductedBy: string;

  @Prop()
  conductedOn: Date;

  @Prop()
  cancelledAt: Date;

  @Prop()
  cancelledBy: string;
}

export const ExitInterviewSchema = SchemaFactory.createForClass(ExitInterview);

ExitInterviewSchema.index({ exitId: 1 }, { unique: true });
