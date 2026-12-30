import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserDocumentController } from './user-document.controller';
import { UserDocumentService } from './user-document.service';
import { UserDocuments,UserDocumentSchema } from 'src/app/schema';
import { ConfigModule } from '@nestjs/config';
import { FileUploadService } from '@app/common';

@Module({
    imports:[
        MongooseModule.forFeature([{name:UserDocuments.name,schema:UserDocumentSchema}]),
        ConfigModule.forRoot()
    ],
    controllers:[UserDocumentController],
            providers:[UserDocumentService,FileUploadService],
            exports:[UserDocumentService,MongooseModule]

})
export class UserDocumentModule {}
