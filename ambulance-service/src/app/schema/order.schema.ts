import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Schema as MongooseSchema } from "mongoose";
export enum OrderCategory {
  PHARMACY = 'Pharmacy',
  STAFF_COMMUTE = 'Staff Commute',
  NURSE_TRANSFER = 'Nurse Transfer',
  SAMPLE_COLLECTIONS = 'Sample Collections',
}

export enum OrderStatus {
  PENDING = 'pending',
  REJECTED = 'rejected',
  ACCEPTED = 'accepted',
  ONGOING = 'ongoing',
    COMPLETED = 'completed',

}

@Schema({ timestamps: true })
export class Order extends Document {
  @Prop({ required: false })
  orderId: string;

  @Prop({ required: false })
  order_id: string;

  @Prop({ required: true })
  client_id: string;

  @Prop({ required: true })
  client_name: string;

  @Prop({ required: true })
  order_value: number;

  @Prop({ required: false, default: 0 })
  handling_charge: number;
  @Prop({ required: false, default: 0 })
  price: number;


  @Prop({ required: true })
  order_date: Date;

  @Prop({
    required: true,
    enum: OrderCategory
  })
  order_category: OrderCategory;

  @Prop({
    type: [
      {
        date: String,
        time: String,
        address: String,
        latitude: Number,
        longitude: Number,
        handling_person: String,
        handling_person_phone: String
      }
    ],
    required: true,
    default: []
  })
  pickup: {
    date: string;
    time: string;
    address: string;
    latitude: number;
    longitude: number;
    handling_person: string;
    handling_person_phone: string;
  }[];

  @Prop({
    type: [
      {
        date: String,
        time: String,
        name: String,
        address: String,
        latitude: Number,
        longitude: Number,
        phone: String
      }
    ],
    required: true,
    default: []
  })
  drop: {
    date: string;
    time: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    phone: string;
  }[];

  @Prop({
    type: [
      {
        bike_type: String,
        bike_number: { type: String, default: "" }
      }
    ],
    required: false,
    default: []
  })
  vehicle?: {
    bike_type: string;
    bike_number: string;
  }[];

  @Prop({
    
    type: [
      {
        id: { type: String, required: false },
        name: { type: String, required: false },
        photo: { type: String, required: false, default: "" }
      }
    ],
    required: false,
    default: []
  })
  rider: {
    id?: string;
    name?: string;
    photo?: string;
  }[];

  @Prop({ type: String, required: false, default: OrderStatus.PENDING })
  status?: OrderStatus;

  @Prop({ type: Boolean, required: false, default: false })
  isOrderPicked?: boolean;

  @Prop({
    type: MongooseSchema.Types.Mixed,
    required: false
  })
  checkList?: Record<string, any>;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
