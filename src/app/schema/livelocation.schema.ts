import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class LiveLocation {
    @Prop()
    liveLocationId: string;

    @Prop()
    liveLocationName: string;

    @Prop({required:false,default:""})
    driverId: string;

    @Prop({required:false,default:""})
    ambulanceId: string;

    @Prop({required:false,default:""})
    vehicleId:string;
    @Prop()
    operatorId: string;

    @Prop({
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number],
            required: true,
            
        }
    })
    location: {
        type: string;
        coordinates: [number, number]; 
    };

    @Prop({ required: true })
    startTime: string;
    @Prop({ required: true })
    endTime: string;

    @Prop({ required: true ,default:"active"})
    status: string;

    @Prop({ required: false, default: "" })
    device_Id: string;

    @Prop({ required: false, unique: false, default: false })
    isDeleted: boolean;

    @Prop({ required: false, unique: false })
    createdOn: Date;

    @Prop({ required: false, unique: false })
    modifiedOn: Date;

}

export const liveLocationSchema = SchemaFactory.createForClass(LiveLocation);


liveLocationSchema.index({ location: '2dsphere' });

export type liveLocationSchemaType = HydratedDocument<LiveLocation>;
