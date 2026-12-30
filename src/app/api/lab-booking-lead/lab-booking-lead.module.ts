import { Module } from '@nestjs/common';
import { LabBookingLeadController } from './lab-booking-lead.controller';
import { LabBookingLeadService } from './lab-booking-lead.service';
import { MongooseModule } from '@nestjs/mongoose';
import {TestBooking,TestBookingSchema,USER,UserSchema,Laboratory,LaboratorySchema,LabToken,LabTokenSchema} from 'src/app/schema'
@Module({
  imports :[MongooseModule.forFeature([{name:TestBooking.name,schema:TestBookingSchema},{name:USER.name,schema:UserSchema},{name:Laboratory.name,schema:LaboratorySchema},{name:LabToken.name,schema:LabTokenSchema}])],
  controllers: [LabBookingLeadController],
  providers: [LabBookingLeadService]
})
export class LabBookingLeadModule {}
