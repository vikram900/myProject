import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
class GalleryItem {
    @Prop({ required: true })
    fileUrl: string;

    @Prop({ required: true })
    imageId: string;
}

@Schema()
export class Vehicle {
    @Prop({ required: false })
    vehicleId: string;
    
    @Prop({ required: false })
    operatorId: string;
    
    @Prop({ required: true })
    driverId: string;
    
    @Prop({ required: false, default: "" })
    categoryId: string;
    
    @Prop({ required: false, default: "" })
    type: string;
    
    @Prop({ required: true, })
    registrationNumber: string;
    
    @Prop({ required: false, default: "" })
    location: string;
    
    @Prop({ required: false, default: "" })
    pricingId: string;
    
    @Prop({ required: false, default: "" })
    status: string;
    
    @Prop({ required: false, default: "" })
    liveLocationId: string;
    
    @Prop({ type: [{ fileUrl: String, imageId: String }], default: [] })
    gallery: GalleryItem[];
    
    @Prop({ required: false, default: "" })
    description: string;
    
    @Prop({ required: false, default: "" })
    price: string;
    
    @Prop({ required: false, default: "" })
    phoneNumber: string;
    
    @Prop({ required: false, default: "" })
    city: string;
    
    @Prop({ required: false, default: "" })
    state: string;
    
    @Prop({ required: false, default: "" })
    fitness: string;
    
    @Prop({ required: false, default: "" })
    avgRating: string;
    
    @Prop({ required: false, })
    isDeleted: false;
    
    @Prop({ required: false, })
    createdOn: Date;
    
    @Prop({ required: false, })
    modifiedOn: Date;
}
export const vehicleSchema = SchemaFactory.createForClass(Vehicle);

vehicleSchema.index({ vehicleId: 1 });

export type vehicleSchemaType = HydratedDocument<Vehicle>
