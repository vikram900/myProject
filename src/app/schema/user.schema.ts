import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export enum roleType {
  OPERATOR = 'operator',
  DRIVER = 'driver',
  USER = 'user',
  PATIENT = 'patient',
  DOCTOR = 'doctor',
  PROVIDER = 'provider',
  ORGANIZATION = 'organization',
}


@Schema()
export class USER {
  @Prop({ required: false })
  userId: string;
  @Prop({ required: false })
  email: string;
  @Prop({ required: false })
  phoneNumber: string;
  @Prop({ required: false, default: null })
  fcmToken: string;
  @Prop({ required: false })
  isDeleted: false;
  @Prop({
    type: String,
    enum: roleType,
    default: roleType.OPERATOR,
  })
  role: roleType;
  @Prop({ required: false })
  password: string;
  @Prop({ required: false })
  createdOn: Date;
  @Prop({ required: false })
  modifiedOn: Date;

  @Prop({ required: false })
  platformId: string;

  @Prop({ required: false })
  platform: string;
}

export const UserSchemas = SchemaFactory.createForClass(USER);

UserSchemas.index({ userId: 1 });
UserSchemas.index({ email: 1 });
UserSchemas.index({ phoneNumber: 1 });
UserSchemas.index({ role: 1 });
UserSchemas.index({ createdOn: 1 });
UserSchemas.index({ modifiedOn: 1 });

export type UserSchemaType = HydratedDocument<USER>;
