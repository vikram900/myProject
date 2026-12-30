import { Module } from '@nestjs/common';
import { DentalBookingService } from './dental-booking.service';
import { DentalBookingController } from './dental-booking.controller';
import { DentalBooking, DentalBookingSchema, DentalToken, DentalTokenSchema } from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';
import mongoose from 'mongoose';
@Module({
  imports:[
    MongooseModule.forFeature([
      {name:DentalBooking.name,schema:DentalBookingSchema},
      {name:DentalToken.name,schema:DentalTokenSchema}
    ])
  ],
  providers: [DentalBookingService],
  controllers: [DentalBookingController]
})
export class DentalBookingModule {}
