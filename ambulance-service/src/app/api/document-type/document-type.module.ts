import { Module } from '@nestjs/common';
import { DocumentTypeController } from './document-type.controller';
import { DocumentTypeService } from './document-type.service';
import { MongooseModule } from '@nestjs/mongoose';
import { DocumentType,DocumentTypeSchema } from 'src/app/schema';
import { ConfigModule } from '@nestjs/config';
import { FileUploadService } from '@app/common';

@Module({
     imports:[
            MongooseModule.forFeature([{name:DocumentType.name,schema:DocumentTypeSchema}]),
            ConfigModule.forRoot()
        ],
        controllers:[DocumentTypeController],
        providers:[DocumentTypeService,FileUploadService],
        exports:[DocumentTypeService,MongooseModule]
})
export class DocumentTypeModule {}
