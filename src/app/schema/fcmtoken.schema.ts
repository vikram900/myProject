import { Schema, SchemaFactory, Prop } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class FcmToken {
 

  @Prop({ required: true })
  userId: string;

  @Prop({ required: false ,default:null})
  fcmToken: string;

//   @Prop({ required: false, unique: false })
//   createdOn: Date;

//   @Prop({ required: false, unique: false })
//   modifiedOn: Date;
}

export const fcmTokenSchema = SchemaFactory.createForClass(FcmToken);

fcmTokenSchema.index({ userId: 1 });


export type fcmTokenSchemaType = HydratedDocument<FcmToken>;
