import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SurveyResponseDocument = SurveyResponse & HydratedDocument<SurveyResponse>;

@Schema({ timestamps: true })
export class SurveyResponse {
  @Prop({ required: true })
  responseId: string;

  @Prop({ required: true })
  survey_id: string;

  @Prop({ required: true })
  order_id: string;

  @Prop({ required: true })
  question_id: string;

  @Prop({ required: false })
  option_id?: string;

  @Prop({ required: false })
  answer_text?: string;

  @Prop({ required: false, default: false })
  isDeleted: boolean;

  @Prop({ required: false })
  createdOn: Date;

  @Prop({ required: false })
  modifiedOn: Date;
}

export const SurveyResponseSchema = SchemaFactory.createForClass(SurveyResponse);

SurveyResponseSchema.index({ survey_id: 1 });
SurveyResponseSchema.index({ order_id: 1 });
SurveyResponseSchema.index({ question_id: 1 });

