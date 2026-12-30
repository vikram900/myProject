import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class MedicalProviderTypes {
  @Prop() medicalProviderTypeId: string;
  @Prop() name: string;
  @Prop() slug: string;
  @Prop() thumbnail: string;
  @Prop() description: string;
  @Prop({
    type: String,
    enum: ['pending', 'active', 'rejected'],
    default: 'pending',
  })
  status: string;
}

export const MedicalProviderTypesSchema = SchemaFactory.createForClass(MedicalProviderTypes);
export type MedicalProviderTypesSchemaType = HydratedDocument<MedicalProviderTypes>;
