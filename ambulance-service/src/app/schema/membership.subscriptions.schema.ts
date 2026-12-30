import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum SubscriptionStatus {
    PENDING = 'pending',
    ACTIVE = 'active',
    EXPIRED = 'expired',
    CANCELLED = 'cancelled',
    REFUNDED = 'refunded'
}

export enum CategoryCode {
    AMB_AGENCY = 'AMB_AGENCY',
    AMB_DRIVER = 'AMB_DRIVER',
    BIKE_RIDER = 'BIKE_RIDER'
}

@Schema({ timestamps: true })
export class MembershipSubscriptions {
    @Prop({ required: true })
    userId: string;
    
    @Prop({ required: true })
    planId: string;
    
    @Prop({ required: true, enum: CategoryCode })
    categoryCode: CategoryCode;
    
    @Prop({ required: true, enum: SubscriptionStatus, default: SubscriptionStatus.PENDING })
    status: SubscriptionStatus;
    
    @Prop({ required: true })
    fromDate: Date;
    
    @Prop({ required: true })
    tillDate: Date;
    
    @Prop({ required: true })
    pricePaid: number;
    
    @Prop({ required: true, default: 'INR' })
    currency: string;
    
    @Prop({ required: true })
    planName: string;
    
    @Prop({ required: true })
    paymentId: string;
}

export const membershipSubscriptionsSchema = SchemaFactory.createForClass(MembershipSubscriptions);

// Indexes for better query performance
membershipSubscriptionsSchema.index({ userId: 1 });
membershipSubscriptionsSchema.index({ planId: 1 });
membershipSubscriptionsSchema.index({ categoryCode: 1 });
membershipSubscriptionsSchema.index({ status: 1 });
membershipSubscriptionsSchema.index({ fromDate: 1 });
membershipSubscriptionsSchema.index({ tillDate: 1 });
membershipSubscriptionsSchema.index({ paymentId: 1 });

export type membershipSubscriptionsSchemaType = HydratedDocument<MembershipSubscriptions>;
