import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class DoctyDoctor extends Document {
  @Prop({ required: false, unique: true })
  id: string;

  @Prop({ required: false })
  name: string;

  @Prop({ required: false })
  email: string;

  @Prop({ required: false ,default:""})
  phone: string;

  @Prop({ required: false})
  gender: string;

  @Prop({ required: false })
  dob: Date;

  @Prop()
  fcmToken: string;
  @Prop({required:false})
  userId: string;
}

export const DoctyDoctorSchema = SchemaFactory.createForClass(DoctyDoctor); 