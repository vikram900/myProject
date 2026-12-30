import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { priceType,priceTypeSchema } from 'src/app/schema';
import { PriceTypeController } from './price-type.controller';
import { PriceTypeService } from './price-type.service';

@Module({
    imports:[
        MongooseModule.forFeature([{name:priceType.name,schema:priceTypeSchema}])
    ],
    controllers:[PriceTypeController],
    providers:[PriceTypeService],
    exports:[MongooseModule]
})
export class PriceTypeModule {

}
