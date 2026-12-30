import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ExitDocumentsDocument = ExitDocuments & Document;

@Schema()
export class ExitDocuments {
  @Prop({ required: true })
  exitId: string;

  @Prop()
  relievingLetterUrl: string;

  @Prop()
  experienceLetterUrl: string;

  @Prop()
  generatedOn: Date;
}

export const ExitDocumentsSchema = SchemaFactory.createForClass(ExitDocuments);

ExitDocumentsSchema.index({ exitId: 1 }, { unique: true });
