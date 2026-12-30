import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';


  export enum SERVICE_MODE{
    ONLINE ='Online', 
   OFFLINE='Offline', 
   HOMEVISIT = 'Home Visit'
 } 

export enum PRICETYPE {
   ONETIME ='One-time', 
   RENTAL='Rental', 
   SUBSCRIPTION='Subscription'
}

  export enum SStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
  }
@Schema()
export class ProviderService {

    @Prop({ required: true })
    providerServiceId: string;
    @Prop()
    providerId: string;
  
    @Prop()
    slug: string;
  
  
    @Prop({ required: true })
    service_name: string;
  
    @Prop()
    duration_minutes: number;
  
    @Prop({enum:SERVICE_MODE,required:true})
    service_mode: SERVICE_MODE;

    @Prop({enum:PRICETYPE,required:true})
    price_type:PRICETYPE ;
  
    @Prop()
    price: number; 
  
    @Prop()
    discount_price: number;
  
    @Prop()
    currency: string;
  
    @Prop()
    rental_period: string;
  
    @Prop()
    subscription_period?: string;

    @Prop()
    subscription_duration_months:number
  
    @Prop()
    thumbnail?: string;
  
    @Prop()
    video_overview: string;
  
    @Prop({ enum: SStatus, default: SStatus.ACTIVE })
    status: SStatus;
    @Prop({ required: false, })
    isDeleted: false;
    @Prop({ required: false, })
    createdOn: Date;
    @Prop({ required: false, })
    modifiedOn: Date;
  }

  
export const ProviderServiceSchema = SchemaFactory.createForClass(ProviderService);

export  type  ProviderServiceSchemaType = HydratedDocument<ProviderService>;


