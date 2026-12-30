import { ConfigModule,ConfigService } from '@nestjs/config';
import { CityController } from './city.controller';
import { CityService } from './city.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Cities,CitySchema } from 'src/app/schema';
import { Module } from '@nestjs/common';

@Module({
     imports:[
            MongooseModule.forFeature([{name:Cities.name,schema:CitySchema}]),   
        ],
        controllers:[CityController],
        providers:[CityService],
        exports:[MongooseModule]
})
export class CityModule {}
