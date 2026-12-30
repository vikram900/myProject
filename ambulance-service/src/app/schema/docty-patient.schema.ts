import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { roleType } from './user.schema';

@Schema({ timestamps: true })
export class DoctyPatient extends Document {
  @Prop({ required: true, })
  id: string;

  @Prop({ required: false })
  name: string;

  @Prop({ required: false, })
  email: string;

  @Prop({ required: false })
  phone: string;

  @Prop({ required: false })
  gender: string;

  @Prop({ required: false })
  dob: Date;
 
  @Prop({required:false})
  fcmToken: string;
  @Prop({required:false})
  userId: string;
}

export const DoctyPatientSchema = SchemaFactory.createForClass(DoctyPatient); 