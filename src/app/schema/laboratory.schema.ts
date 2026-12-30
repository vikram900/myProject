
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type LaboratoryDocument = Laboratory & Document;

@Schema({ timestamps: true })
export class Laboratory {


  @Prop({ required: false,default:"54654789809-0" })
  laborarotyId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true,  })
  state: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  lab_id: string;

  @Prop({ required: true })
  location_id: string;

  @Prop({ required: true })
  location_name: string;

  @Prop({ required: true })
  contact_person: string;
  @Prop({ required: true })
  contact_phone: string;
  @Prop({ required: true })
  contact_email: string;
  



 
}

export const LaboratorySchema = SchemaFactory.createForClass(Laboratory);
