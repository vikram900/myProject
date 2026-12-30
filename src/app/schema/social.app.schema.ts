import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';


@Schema()
export class SocialApp {

    @Prop({  required: true })
      socialAppId: string;

  @Prop({  required: true })
  name: string;

  @Prop({ required: true })
  author: string;

  @Prop({ required: false })
  icon: string;

  @Prop({ required: true })
  cover_image: string;

  @Prop({ required: false })
  description: string;

  @Prop({ required: false })
  address: string;

  @Prop({ required: false })
  email: string;

  @Prop({ required: false })
  phone: string;

  @Prop({ required: false, default: 'admin' })
  postPermission: string; // 'admin' or 'member'

  @Prop()
  createdOn: Date;

  @Prop()
  modifiedOn: Date;

  @Prop({ required: true, default: false })
  isDeleted: boolean;
}

export const SocialAppSchema = SchemaFactory.createForClass(SocialApp);

SocialAppSchema.index({ socialAppId: 1 });

export type SocialAppSchemaType = HydratedDocument<SocialApp>;

