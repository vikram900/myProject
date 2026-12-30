import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum Gender {
    Male = 'male',
    FEMALE = 'female',
    OTHER = 'other'
  }

  export enum pStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
  }
@Schema()
export class MedicalProvider {

    @Prop({ required: true })
    providerId: string;
    @Prop({ required: true })
    userId: string;
    @Prop()
    full_name: string;
  
    @Prop()
    slug: string;
  
    @Prop({ enum: Gender, required: true })
    gender: Gender;
  
    @Prop({ required: true })
    provider_type_id: string;
  
    @Prop()
    qualification: string;
  
    @Prop()
    experience_years: number;
  
    @Prop()
    languages: string; 
  
    @Prop()
    specialization: string;

    @Prop()
  licence?: string;
  
    @Prop()
    bio: string;
  
    @Prop()
    photo_url: string;
  
    @Prop()
    phone_number?: string;
  
    @Prop()
    email?: string;
  
    @Prop()
    clinic_name: string;
  
    @Prop()
    location: string;
  
    @Prop({ enum: pStatus, default: pStatus.ACTIVE })
    status: pStatus;
    @Prop({ required: false, })
    isDeleted: false;
    @Prop({ required: false, })
    createdOn: Date;
    @Prop({ required: false, })
    modifiedOn: Date;
  }

  
export const MedicalProviderSchema = SchemaFactory.createForClass(MedicalProvider);

export type MedicalProviderSchemaType = HydratedDocument<MedicalProvider>;