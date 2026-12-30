
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export enum RESOURCETYPE {
    FILE ='file', 
    URl='url'
 }
@Schema() 
export class ProviderServiceGuide {

    @Prop({ required: true })
  guideId: string; 
  
  @Prop({ required: false })
  providerServiceId: string; 

  @Prop({enum:RESOURCETYPE, required: false })
  resource_type: RESOURCETYPE;

  @Prop({ required: false })
  resource_description?: string;

  @Prop({ required: false })
  resource_url?: string;

  @Prop({ required: false, })
    createdOn: Date;
    @Prop({ required: false, })
    modifiedOn: Date;
    @Prop({ required: false, })
    isDeleted: false;
}

export const ServiceGuideSchema = SchemaFactory.createForClass(ProviderServiceGuide);
export type ServiceGuideSchemaType = HydratedDocument<ProviderServiceGuide>;
