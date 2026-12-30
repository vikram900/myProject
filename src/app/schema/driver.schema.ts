import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export enum dStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum driverRoleType {
  AMBULANCE_DRIVER = 'ambulance_driver',
  RIDER = 'rider'
}
@Schema()
export class Driver {
  @Prop({ required: false })
  driverId: string;
  @Prop({ required: false })
  userId: string;
  @Prop({ required: false })
  firstName: string;
  @Prop({ required: false })
  lastName: string;
  @Prop({ required: false })
  email: string;
  @Prop({ required: false })
  phoneNumber: string;
  @Prop({ required: false })
  address: string;
  @Prop({ required: false })
  city: string;
  @Prop({ required: false })
  state: string;
  @Prop({ required: false })
  pinCode: string;
  @Prop({ required: false, default: '' })
  profilePic: string;
  @Prop({ required: false })
  operatorId: string;
  @Prop({ required: false })
  gender: string;
  @Prop({ required: false })
  isDeleted: false;
  @Prop({
    type: String,
    enum: dStatus,
    default: dStatus.ACTIVE,
  })
  status: dStatus;
  @Prop({ required: false })
  createdOn: Date;
  @Prop({ required: false })
  modifiedOn: Date;

  @Prop({ required: false, default: driverRoleType.AMBULANCE_DRIVER })
  driverType: driverRoleType;

  @Prop({ required: false, default: false })
  isWalletCreated: boolean;

  @Prop({ required: false, default: true })
  isOnDuty: boolean;
}

export const DriverSchema = SchemaFactory.createForClass(Driver);

DriverSchema.index({ driverId: 1 });
DriverSchema.index({ email: 1 });
DriverSchema.index({ phoneNumber: 1 });
DriverSchema.index({ createdOn: 1 });
DriverSchema.index({ modifiedOn: 1 });
DriverSchema.index({ userId: 1 });
DriverSchema.index({ operatorId: 1 });

export type DriverSchemaType = HydratedDocument<Driver>;
