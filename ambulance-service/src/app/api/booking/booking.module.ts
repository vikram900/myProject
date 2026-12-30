import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { BookingDetails, BookingDetailsSchema, Login, loginSchema, USER, UserSchemas ,UserData,UserSchema} from 'src/app/schema';
import { BookingController } from './booking.controller';
import { BookingService } from './booking.service';
import { OtpService } from './otp-verify/otp.service';
import { OtpController } from './otp-verify/otp.controller';
import { AmbulanceFinancialDashboardService } from './ambulance-financial-dashboard.service';
import { AmbulanceFinancialDashboardController } from './ambulance-financial-dashboard.controller';
import { HttpModule } from '@nestjs/axios';
import { RequestsModule } from '../requests/requests.module';
import { AmbulancePriceModule } from '../ambulance-price/ambulance-price.module';
import { AmbulanceRequestSchema, AmbulanceRequest,DoctyPatientSchema,DoctyPatient,DoctyDoctorSchema,DoctyDoctor } from 'src/app/schema';
import{AgoraGroupService} from '../agora-group/agora-group.service';
import { AgoraGroupModule } from '../agora-group/agora-group.module';
import { LiveLocationModule } from '../live-location/live-location.module';
import { NotificationSoundModule } from '../notification-sound/notification-sound.module';
@Module({
  imports: [
    AmbulancePriceModule,
    RequestsModule,
    MongooseModule.forFeature([
      { name: BookingDetails.name, schema: BookingDetailsSchema },
      { name: AmbulanceRequest.name, schema: AmbulanceRequestSchema },
      { name: DoctyPatient.name, schema: DoctyPatientSchema },
        {name: Login.name, schema: loginSchema},
        {name: USER.name, schema: UserSchemas},
        {name: UserData.name, schema: UserSchema},
        {name: DoctyDoctor.name, schema: DoctyDoctorSchema}
    ]),
    ConfigModule.forRoot(),
    HttpModule,
    AgoraGroupModule,
    LiveLocationModule,
    NotificationSoundModule
  ],
  controllers: [BookingController, OtpController, AmbulanceFinancialDashboardController],
  providers: [BookingService, OtpService, AgoraGroupService, AmbulanceFinancialDashboardService],
  exports: [BookingService, OtpService, MongooseModule],
})
export class BookingModule {}
