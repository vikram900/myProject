import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Ambulance,
  ambulanceSchema,
  Driver,
  DriverSchema,
  FcmToken,
  fcmTokenSchema,
  LiveLocation,
  liveLocationSchema,
  AmbulancePrice,
  ambulancePriceSchema,
  SosRequest,
  SosRequestSchema,
} from 'src/app/schema';
import { AuthModule } from '../auth/auth.module';
import { SosController } from './sos.controller';
import { SosService } from './sos.service';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([
      { name: SosRequest.name, schema: SosRequestSchema },
      { name: LiveLocation.name, schema: liveLocationSchema },
      { name: Driver.name, schema: DriverSchema },
      { name: FcmToken.name, schema: fcmTokenSchema },
      { name: Ambulance.name, schema: ambulanceSchema },
      { name: AmbulancePrice.name, schema: ambulancePriceSchema },
    ]),
  ],
  controllers: [SosController],
  providers: [SosService],
  exports: [SosService],
})
export class SosModule {}
