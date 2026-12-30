import { Prop, Schema, SchemaFactory, raw } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';


@Schema()
export class Countries {
  @Prop({ required: true })
  countryId: string;

  @Prop({ required: true })
  countryName: string;
  @Prop({ required: false })
  companyId: string;
  @Prop({ required: true })
  createdOn: Date;

  @Prop({ required: true })
  modifiedOn: Date;

  @Prop({ required: true, default: false })
  isDeleted: boolean;

  @Prop({ required: true })
  currency: string;

  @Prop({ required: true })
  currencySymbol: string;

  @Prop({ required: true, default: 0 })
  inrRate: number;

 

}

export const CountrySchema = SchemaFactory.createForClass(Countries);
CountrySchema.index({ countryId: 1 });

export type CountrySchemaType = HydratedDocument<Countries>;


