import { Module } from '@nestjs/common';
import { ConfigModule,ConfigService } from '@nestjs/config';
import {
  Ambulance,
  ambulanceSchema,
  RequiredDocument,
  RequiredDocumentSchema,
  UploadedDocument,
  UploadedDocumentSchema,
} from 'src/app/schema';
import { FileUploadService } from '@app/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AmbulanceController } from './ambulance.controller';
import { AmbulanceService } from './ambulance.service';
// import { AuthService } from '../auth/auth.service';



@Module({
    imports:[
        MongooseModule.forFeature([
            {name:Ambulance.name,schema:ambulanceSchema},
            {name:RequiredDocument.name,schema:RequiredDocumentSchema},
            {name:UploadedDocument.name,schema:UploadedDocumentSchema},
        ]),
        ConfigModule.forRoot()
    ],
    controllers:[AmbulanceController],
    providers:[AmbulanceService,FileUploadService],
    exports:[AmbulanceService,MongooseModule]
})
export class AmbulanceModule {}
