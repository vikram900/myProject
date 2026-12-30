import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TherapyBookingService } from './therapy-booking.service';
import { TherapyBookingController } from './therapy-booking.controller';
import { TherapyBooking, TherapyBookingSchema } from './schemas/therapy-booking.schema';
import { TherapyToken, TherapyTokenSchema } from 'src/app/schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TherapyBooking.name, schema: TherapyBookingSchema },
      { name: TherapyToken.name, schema: TherapyTokenSchema },
    ]),
  ],
  controllers: [TherapyBookingController],
  providers: [TherapyBookingService],
  exports: [TherapyBookingService],
})
export class TherapyBookingModule {}
