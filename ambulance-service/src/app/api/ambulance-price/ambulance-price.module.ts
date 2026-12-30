import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AmbulancePrice,ambulancePriceSchema } from 'src/app/schema';
import { AmbulancePriceController } from './ambulance-price.controller';
import { AmbulancePriceService } from './ambulance-price.service';


@Module({
    imports:[
       MongooseModule.forFeature([{name:AmbulancePrice.name,schema:ambulancePriceSchema}])
    ],
    controllers:[AmbulancePriceController],
    providers:[AmbulancePriceService],
    exports:[MongooseModule,AmbulancePriceService]
})
export class AmbulancePriceModule {}
