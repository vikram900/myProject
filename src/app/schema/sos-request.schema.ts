import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum SosStatus {
  BROADCASTING = 'broadcasting',
  ACCEPTED = 'accepted',
  CANCELLED = 'cancelled',
}

@Schema({ collection: 'sosrequests' })
export class SosRequest {
  @Prop({ required: true, unique: true })
  sosId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  })
  location: {
    type: string;
    coordinates: [number, number];
  };

  @Prop({
    type: String,
    enum: SosStatus,
    default: SosStatus.BROADCASTING,
  })
  status: SosStatus;

  @Prop({ required: false, default: '' })
  emergencyType: string;

  @Prop({ required: false, default: '' })
  notes: string;

  @Prop({ required: false, default: '' })
  acceptedDriverId: string;

  @Prop({ required: false })
  acceptedAt: Date;

  @Prop({ type: [String], default: [] })
  notifiedDriverIds: string[];

  @Prop({ required: true, default: 5 })
  currentRadiusKm: number;

  @Prop({ required: false, default: '' })
  vehicleId: string;

  @Prop({ required: false, default: 0 })
  estimatedDistanceKm: number;

  @Prop({ required: false, default: 0 })
  estimatedRatePerKm: number;

  @Prop({ required: false, default: 0 })
  estimatedMinBilled: number;

  @Prop({ required: false, default: 0 })
  estimatedTotalPrice: number;

  @Prop({ required: false, default: '' })
  estimatedPriceUnit: string;

  @Prop({ required: false, default: 0 })
  estimatedTax: number;

  @Prop({ required: false, default: 0 })
  rebroadcastCount: number;

  @Prop({ required: false })
  createdOn: Date;

  @Prop({ required: false })
  modifiedOn: Date;
}

export const SosRequestSchema = SchemaFactory.createForClass(SosRequest);

SosRequestSchema.index({ sosId: 1 });
SosRequestSchema.index({ userId: 1, createdOn: -1 });
SosRequestSchema.index({ status: 1 });
SosRequestSchema.index({ location: '2dsphere' });

export type SosRequestDocument = HydratedDocument<SosRequest>;
