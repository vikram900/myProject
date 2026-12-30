import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type FeedbackDocument = Feedback & Document;

@Schema({ timestamps: true })
export class Feedback {
    @Prop({ required: true })
    feedbackId: string;

    @Prop({ required: true })
    customerId: string;

    @Prop({ required: true })
    bookingId: string;

    @Prop({ required: true })
    message: string;

    @Prop({ required: false })
    isAmbulanceReachedOnTime: string;

    @Prop({ required: false })
    ambulanceStaffBehaviour: string;

    @Prop({ required: false })
    medicalStaffBehaviour: string;

    @Prop({ required: false })
    ambulanceCleanliness: string;

    @Prop({ required: false })
    medicalCleanliness: string;


    @Prop({ required: false })
    payBeyondAmbulanceFare:string 
   
    @Prop({required:false})
    rating?: number;

    @Prop({default:false})
    isDeleted:boolean;
}

export const FeedbackSchema = SchemaFactory.createForClass(Feedback);

FeedbackSchema.index({feedbackId:1})
FeedbackSchema.index({customerId:1})