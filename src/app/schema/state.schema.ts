import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';


@Schema()
export class State {
  @Prop({  required: true })
  stateId: string;

  @Prop({ required: true })
  stateName: string;

  @Prop({ required: false })
  companyId: string;

  @Prop({ required: true })
  countryId: string;

  @Prop({ required: false })
  countryName: string;

  @Prop()
  createdOn: Date;

  @Prop()
  modifiedOn: Date;

  @Prop({ required: true, default: false })
  isDeleted: boolean;
}

export const StateSchema = SchemaFactory.createForClass(State);

StateSchema.index({ stateId: 1 });

export type StateSchemaType = HydratedDocument<State>;
