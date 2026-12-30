import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class Organization {
  @Prop({ required: true })
  organizationId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: false })
  email: string;

  @Prop({ required: false })
  phoneNumber: string;

  @Prop({ required: false })
  address: string;

  @Prop({ required: false })
  industryType: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ required: false })
  createdOn: Date;

  @Prop({ required: false })
  modifiedOn: Date;
  @Prop({})
  appId:string
}

export const OrganizationSchema = SchemaFactory.createForClass(Organization);

OrganizationSchema.index({ organizationId: 1 });
OrganizationSchema.index({ userId: 1 });

export type OrganizationDocument = HydratedDocument<Organization>;