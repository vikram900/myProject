import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';


@Schema()
export class TestSuggestion {
    @Prop({})
    testSuggestionId:string
  @Prop({})
  test_id: string;

  @Prop({})
  disease_id : string;

  @Prop()
  createdOn: Date;

  @Prop()
  modifiedOn: Date;

  @Prop({ required: true, default: false })
  isDeleted: boolean;
}

export const TestSuggestionSchema = SchemaFactory.createForClass(TestSuggestion);

export type TestSuggestionSchemaType = HydratedDocument<TestSuggestion>;
