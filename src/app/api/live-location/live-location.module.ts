import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigService,ConfigModule } from '@nestjs/config';
import { LiveLocation,liveLocationSchema } from 'src/app/schema';
import { LiveLocationController } from './live-location.controller';
import { LiveLocationService } from './live-location.service';
import { AuthService } from '../auth/auth.service';
import { FileUploadService } from '@app/common';

@Module({
imports:[
    MongooseModule.forFeature([{name:LiveLocation.name,schema:liveLocationSchema}]),
    ConfigModule.forRoot()
],
controllers:[LiveLocationController],
providers:[LiveLocationService, AuthService, FileUploadService],
exports:[MongooseModule,LiveLocationService]
    
})
export class LiveLocationModule {}
