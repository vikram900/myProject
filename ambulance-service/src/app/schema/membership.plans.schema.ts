import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
export enum Code {
    AMB_AGENCY = 'AMB_AGENCY',
    AMB_DRIVER = 'AMB_DRIVER',
    BIKE_RIDER = 'BIKE_RIDER'
}
@Schema()
export class MembershipPlans {
    @Prop({ required: true, default: uuidv4 })
    id: string;
    
    @Prop({ required: true, enum: Code })
    code: Code;
    
    @Prop({ required: true })
    name: string;
    
    @Prop({ required: false, default: "" })
    description: string;
    
    @Prop({ required: false, default: "" })
    iconUrl: string;
    
    @Prop({ required: false, default: true })
    isActive: boolean;
    
    @Prop({ required: false, default: Date.now })
    createdAt: Date;
    
    @Prop({ required: false, default: Date.now })
    updatedAt: Date;
}

export const membershipPlansSchema = SchemaFactory.createForClass(MembershipPlans);

membershipPlansSchema.index({ code: 1 });
membershipPlansSchema.index({ isActive: 1 });
membershipPlansSchema.index({ id: 1 });

export type membershipPlansSchemaType = HydratedDocument<MembershipPlans>
