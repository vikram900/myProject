import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LeadsAnalyticsController } from './leads-analytics.controller';
import { LeadsAnalyticsService } from './leads-analytics.service';
import { TestBooking, TestBookingSchema } from 'src/app/schema/labBookingLead.schema';
import { DentalBooking, DentalBookingSchema } from 'src/app/schema/dental.booking.schema';
import { TherapyBooking, TherapyBookingSchema } from 'src/app/api/therapy-booking/schemas/therapy-booking.schema';
import { ConsultationLead, ConsultationLeadSchema } from 'src/app/api/consultation-leads/schemas/consultation-lead.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TestBooking.name, schema: TestBookingSchema },
      { name: DentalBooking.name, schema: DentalBookingSchema },
      { name: TherapyBooking.name, schema: TherapyBookingSchema },
      { name: ConsultationLead.name, schema: ConsultationLeadSchema },
    ]),
  ],
  controllers: [LeadsAnalyticsController],
  providers: [LeadsAnalyticsService],
  exports: [LeadsAnalyticsService],
})
export class LeadsAnalyticsModule {}

