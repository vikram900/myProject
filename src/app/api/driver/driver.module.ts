import { Module } from '@nestjs/common';
import { ConfigModule,ConfigService } from '@nestjs/config';
import { Driver,DriverSchema } from 'src/app/schema/driver.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { DriverController } from './driver.controller';
import { DriverService } from './driver.service';
import { FileUploadService } from '@app/common';
import {
  Login,
  loginSchema,
  USER,
  UserSchemas,
  Ambulance,
  ambulanceSchema,
  Vehicle,
  vehicleSchema,
  RequiredDocument,
  RequiredDocumentSchema,
  UploadedDocument,
  UploadedDocumentSchema,
  BookingDetails,
  BookingDetailsSchema,
} from 'src/app/schema';

@Module({
    imports:[
        MongooseModule.forFeature([
            { name: Driver.name, schema: DriverSchema },
            {name: Login.name, schema: loginSchema},
            {name: USER.name, schema: UserSchemas},
            { name: Ambulance.name, schema: ambulanceSchema },
            { name: Vehicle.name, schema: vehicleSchema },
            { name: RequiredDocument.name, schema: RequiredDocumentSchema },
            { name: UploadedDocument.name, schema: UploadedDocumentSchema },
            { name: BookingDetails.name, schema: BookingDetailsSchema },
        ]),
    ],
    controllers:[DriverController],
    providers:[DriverService,FileUploadService],
    exports:[DriverService,FileUploadService]
})
export class DriverModule {}
