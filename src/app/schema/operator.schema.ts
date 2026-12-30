import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum RoleType {
  AGENCY = 'agency',
  INDIVIDUAL = 'Individual Provider',
}
export enum Status {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}
@Schema()
export class Operator {
  @Prop({ required: false })
  operatorId: string;
  @Prop({ required: false })
  userId: string;
  @Prop({ required: false })
  firstName: string;
  @Prop({ required: false })
  lastName: string;
  @Prop({ required: false })
  email: string;
  // @Prop({ required: false })
  // pin: string;
  @Prop({ required: false })
  phoneNumber: string;
  @Prop({ required: false, default: '' })
  profilePic: string;
  // @Prop({ required: false, default: '' })
  // token: string;
  // @Prop({ required: false, default: '' })
  // otp: string;
  // @Prop({ required: false, default: 1 })
  // duid: number;
  @Prop({
    type: String,
    enum: RoleType,
    default: RoleType.INDIVIDUAL,
  })
  role: RoleType;
  @Prop({
    type: String,
    enum: Status,
    default: Status.ACTIVE,
  })
  status: Status;
  @Prop({ required: false })
  isDeleted: false;
  @Prop({ required: false })
  createdOn: Date;
  @Prop({ required: false })
  modifiedOn: Date;

  // Agency Information
  @Prop({ required: false })
  agency_name?: string;

  @Prop({ required: false })
  address?: string;

  @Prop({ required: false })
  lat?: number;

  @Prop({ required: false })
  long?: number;

  @Prop({ required: false })
  about?: string;

  @Prop({ required: false })
  helpline_no?: string;

  @Prop({ required: false })
  whatsapp_no?: string;

  @Prop({ required: false })
  cover_image?: string;

  @Prop({ required: false })
  icon?: string;

  @Prop({ required: false })
  city?: string;

  @Prop({ required: false })
  state?: string;

  @Prop({ required: false })
  pin?: string;

  // Banking Information
  @Prop({
    type: {
      account_number: String,
      account_holder: String,
      ifsc: String,
      bank: String
    },
    required: false
  })
  banking?: {
    account_number: string;
    account_holder: string;
    ifsc: string;
    bank: string;
  };

  // Offices
  @Prop({
    type: [
      {
        city: String,
        state: String,
        address: String,
        lat: Number,
        long: Number,
        phone: String,
        contact_person: String,
        title: String
      }
    ],
    required: false,
    default: []
  })
  offices?: {
    city: string;
    state: string;
    address: string;
    lat: number;
    long: number;
    phone: string;
    contact_person: string;
    title: string;
  }[];

  // Social Media Links
  @Prop({ required: false })
  website?: string;

  @Prop({ required: false })
  facebook?: string;

  @Prop({ required: false })
  instagram?: string;

  @Prop({ required: false })
  linkedin?: string;
}

export const operatorSchema = SchemaFactory.createForClass(Operator);

operatorSchema.index({ operatorId: 1 });
operatorSchema.index({ email: 1 });
operatorSchema.index({ userId: 1 });
operatorSchema.index({ createdOn: 1 });
operatorSchema.index({ modifiedOn: 1 });

export type operatorSchemaType = HydratedDocument<Operator>;
