import { Module } from '@nestjs/common';
import { ServiceBookingService } from './service-booking.service';
import { ServiceBookingController } from './service-booking.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { ServiceBooking,ServiceBookingSchema } from 'src/app/schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: ServiceBooking.name, schema: ServiceBookingSchema }])],
  providers: [ServiceBookingService],
  controllers: [ServiceBookingController]
})
export class ServiceBookingModule {}
