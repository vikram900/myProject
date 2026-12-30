import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum HolidayType {
  NATIONAL = 'NATIONAL',
  PUBLIC = 'PUBLIC',
  OPTIONAL = 'OPTIONAL',
  RELIGIOUS = 'RELIGIOUS',
}

export type HolidayDocument = Holiday & Document;

@Schema({ timestamps: true })
export class Holiday {
  @Prop({ required: true })
  organizationId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, type: Date })
  date: Date;

  @Prop({ required: true, enum: HolidayType })
  type: HolidayType;

  @Prop({ required: false })
  description?: string;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const HolidaySchema = SchemaFactory.createForClass(Holiday);

HolidaySchema.index({ organizationId: 1, date: 1, isDeleted: 1 });
HolidaySchema.index({ organizationId: 1, isDeleted: 1 });
