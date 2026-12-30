import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema() // Automatically adds createdAt and updatedAt fields
export class ProviderServiceGallery {

    @Prop({ required: true })
  serviceGalleryId: string; 
  
  @Prop({ required: true })
  providerServiceId: string; 

  @Prop({ required: true })
  image_url: string;

  @Prop({ required: false })
  description?: string;

  @Prop({ required: false })
  sort_order?: number;

  @Prop({ required: false, })
    createdOn: Date;
    @Prop({ required: false, })
    modifiedOn: Date;
    @Prop({ required: false, })
    isDeleted: false;
}

export type ProviderServiceGalleryDocument = HydratedDocument<ProviderServiceGallery>;
export const ProviderServiceGallerySchema = SchemaFactory.createForClass(ProviderServiceGallery);
