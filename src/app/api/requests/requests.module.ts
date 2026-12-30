import { Module } from '@nestjs/common';
import { RequestsController } from './requests.controller';
import { RequestsService } from './requests.service';
import {
  AmbulanceRequest,
  AmbulanceRequestSchema,
  BookingDetails,
  BookingDetailsSchema,
  Login,
  loginSchema,
  USER,
  UserSchemas,
  DoctyDoctor,
  DoctyDoctorSchema
} from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';
import { BookingModule } from '../booking/booking.module';
import{AgoraGroupService} from '../agora-group/agora-group.service';
import { AgoraGroupModule } from '../agora-group/agora-group.module';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AmbulanceRequest.name, schema: AmbulanceRequestSchema },
      { name: BookingDetails.name, schema: BookingDetailsSchema },
      {name: Login.name, schema: loginSchema},
      {name: USER.name, schema: UserSchemas},
       {name:DoctyDoctor.name,schema:DoctyDoctorSchema}
    ]),
    AgoraGroupModule
  ],
  controllers: [RequestsController],
  providers: [RequestsService],
  exports: [RequestsService]
})
export class RequestsModule {}
