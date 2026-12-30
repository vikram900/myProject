import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PerformanceMetricMasterDocument = PerformanceMetricMaster & Document;

@Schema({ timestamps: true })
export class PerformanceMetricMaster {
  @Prop({ required: true })
  metricId: string;

 
  @Prop({ required: false })
  organizationId?: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: false })
  description?: string;
script
  @Prop({ required: false, default: 0 })
  displayOrder: number;

  @Prop({ required: false, default: true })
  isActive: boolean;

  @Prop({ required: false, default: false })
  isDeleted: boolean;
}

export const PerformanceMetricMasterSchema = SchemaFactory.createForClass(PerformanceMetricMaster);

PerformanceMetricMasterSchema.index({ organizationId: 1, isDeleted: 1, isActive: 1 });
PerformanceMetricMasterSchema.index({ metricId: 1 });
