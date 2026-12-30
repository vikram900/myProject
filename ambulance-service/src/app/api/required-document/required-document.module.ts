import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { RequiredDocumentController } from './required-document.controller';
import { RequiredDocumentService } from './required-document.service';
import { RequiredDocument, RequiredDocumentSchema } from 'src/app/schema';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: RequiredDocument.name, schema: RequiredDocumentSchema }]),
        ConfigModule.forRoot(),
    ],
    controllers: [RequiredDocumentController],
    providers: [RequiredDocumentService],
    exports: [RequiredDocumentService, MongooseModule],
})
export class RequiredDocumentModule { }
