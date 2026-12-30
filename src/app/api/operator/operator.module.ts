import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OperatorService } from './operator.service';
import { OperatorController } from './operator.controller';
import {
  Operator,
  operatorSchema,
  Login,
  loginSchema,
  USER,
  UserSchemas,
  RequiredDocument,
  RequiredDocumentSchema,
  UploadedDocument,
  UploadedDocumentSchema,
} from 'src/app/schema';
import { FileUploadService } from '@app/common';
import { AuthService } from '../auth/auth.service';





@Module({
    imports:[
        MongooseModule.forFeature([{ name: Operator.name, schema: operatorSchema },
        {name: Login.name, schema: loginSchema},
        {name: USER.name, schema: UserSchemas},
        {name: RequiredDocument.name, schema: RequiredDocumentSchema},
        {name: UploadedDocument.name, schema: UploadedDocumentSchema}]),
     
        // MulterModule.register({ dest: './uploads' })
       
    ],
    controllers: [OperatorController],
    providers: [OperatorService,FileUploadService,AuthService],
    exports: [OperatorService, MongooseModule],
    
})
export class OperatorModule {}
