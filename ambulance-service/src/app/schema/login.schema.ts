import { Schema, SchemaFactory, Prop } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class Login {
  @Prop()
  loginId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: false })
  driverId: string;

  @Prop({ required: false })
  operatorId: string;

  @Prop({ required: false })
  password: string;
  @Prop({ required: false ,default:null})
  fcmToken: string;

  @Prop({ required: false })
  lastLoginIp: string;

  @Prop({ required: false })
  lastLoginDevice: string;

  @Prop({ required: false })
  lastLoginBrowser: string;

  @Prop({ required: false })
  lastLogin: Date;

  @Prop({ required: false, unique: false })
  createdOn: Date;

  @Prop({ required: false, unique: false })
  modifiedOn: Date;
}

export const loginSchema = SchemaFactory.createForClass(Login);

loginSchema.index({ userId: 1 });
loginSchema.index({ driverId: 1 });
loginSchema.index({ operatorId: 1 });
loginSchema.index({ createdOn: 1 });
loginSchema.index({ modifiedOn: 1 });

export type LoginSchemaType = HydratedDocument<Login>;
