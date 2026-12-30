import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';



@Schema()
export class Cities {
  @Prop({  required: true })
  cityId: string;


  @Prop({ required: true })
  cityName: string;

  @Prop({ required: true })
  stateId: string;

  @Prop({ required: true })
  stateName: string;

  @Prop({ required: true })
  countryId: string;

  @Prop({ required: true })
  countryName: string;

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ required: false, })
  createdOn: Date;
  @Prop({ required: false, })
  modifiedOn: Date;
}

export const CitySchema = SchemaFactory.createForClass(Cities);
CitySchema.index({ cityId: 1 });

export type CitySchemaType = HydratedDocument<Cities>;

