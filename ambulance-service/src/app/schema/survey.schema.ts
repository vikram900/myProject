import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SurveyDocument = Survey & HydratedDocument<Survey>;

@Schema({ timestamps: true })
export class Survey {
  @Prop({ required: true })
  surveyId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  type: string; // pharmacy | consultation | lab | ambulance

  @Prop({ required: false })
  description?: string;

  @Prop({ default: true })
  is_active: boolean;

  @Prop({
    type: [
      {
        question_id: { type: String, required: true },
        text: { type: String, required: true },
        type: { type: String, required: true }, // single | multiple | text
        order: { type: Number, required: true },
        options: {
          type: [
            {
              option_id: { type: String, required: true },
              text: { type: String, required: true },
              value: { type: Number, default: 0 },
              order: { type: Number, required: true },
            },
          ],
          default: [],
        },
      },
    ],
    default: [],
  })
  questions: Array<{
    question_id: string;
    text: string;
    type: string;
    order: number;
    options: Array<{
      option_id: string;
      text: string;
      value?: number;
      order: number;
    }>;
  }>;

  @Prop({ required: false, default: false })
  isDeleted: boolean;

  @Prop({ required: false })
  createdOn: Date;

  @Prop({ required: false })
  modifiedOn: Date;
}

export const SurveySchema = SchemaFactory.createForClass(Survey);

SurveySchema.index({ surveyId: 1 });
SurveySchema.index({ type: 1 });
SurveySchema.index({ is_active: 1 });

