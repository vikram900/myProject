import { Module } from '@nestjs/common';
import { RazorpayController } from './razorpay.controller';
import { RazorpayService } from './razorpay.service';
import { RazorpayGatewayService } from 'src/app/services/razorpay/razorpay.service'
import { BookingDetails, BookingDetailsSchema, BookingPayment, BookingPaymentSchema, Counter, CounterSchema } from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';
@Module({
  imports: [MongooseModule.forFeature([
    {
      name: BookingDetails.name,
      schema: BookingDetailsSchema
    },
    {
      name: BookingPayment.name,
      schema: BookingPaymentSchema
    },
    {
      name: Counter.name,
      schema: CounterSchema
    },
  ])],
  controllers: [RazorpayController],
  providers: [RazorpayService, RazorpayGatewayService]
})
export class RazorpayModule { }
