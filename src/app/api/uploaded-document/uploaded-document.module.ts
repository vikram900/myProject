import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { FileUploadService } from '@app/common';
import { UploadedDocumentController } from './uploaded-document.controller';
import { UploadedDocumentService } from './uploaded-document.service';
import {
  Ambulance,
  ambulanceSchema,
  Driver,
  DriverSchema,
  Operator,
  operatorSchema,
  RequiredDocument,
  RequiredDocumentSchema,
  UploadedDocument,
  UploadedDocumentSchema,
} from 'src/app/schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: UploadedDocument.name, schema: UploadedDocumentSchema },
      { name: RequiredDocument.name, schema: RequiredDocumentSchema },
      { name: Driver.name, schema: DriverSchema },
      { name: Operator.name, schema: operatorSchema },
      { name: Ambulance.name, schema: ambulanceSchema },
    ]),
    ConfigModule.forRoot(),
  ],
  controllers: [UploadedDocumentController],
  providers: [UploadedDocumentService, FileUploadService],
  exports: [UploadedDocumentService, MongooseModule],
})
export class UploadedDocumentModule {}
