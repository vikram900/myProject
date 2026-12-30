import { Module } from '@nestjs/common';
import { ConfigModule,ConfigService } from '@nestjs/config';
import { CountryController } from './country.controller';
import { CountryService } from './country.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Countries,CountrySchema } from 'src/app/schema';

@Module({
    imports:[
        MongooseModule.forFeature([{name:Countries.name,schema:CountrySchema}]),   
    ],
    controllers:[CountryController],
    providers:[CountryService],
    exports:[MongooseModule]
})
export class CountryModule {
 
}
