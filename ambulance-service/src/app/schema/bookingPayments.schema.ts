import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class BookingPayment {
    @Prop({ required: false})
    bookingNumber: number;

    @Prop({ required: true })
    bookingId: string;

    @Prop({ required: false })
    razorpayPaymentId: string;

    @Prop({ required: false })
    razorpayOrderId: string;

    @Prop({ required: true })
    amount: number;

    @Prop({ required: true })
    userId: string;

    @Prop({ required: true })
    date: Date

    @Prop({ required: false, default: "" })
    receipt: string;

    @Prop({ required: false})
    status: string;

    @Prop({ required: false })
    method: string;

    @Prop({ required: false })
    currency :string

    @Prop({ required: false })
    paymentMode :string

    @Prop({ required: false })
    qrCodeId :string;
    @Prop({ required: false })
    paymentLinkId :string;
   
}

export const BookingPaymentSchema = SchemaFactory.createForClass(BookingPayment);

export type BookingPaymentSchemaType = HydratedDocument<BookingPayment>;

BookingPaymentSchema.index({ userId: 1 });
BookingPaymentSchema.index({ bookingNumber: 1 });