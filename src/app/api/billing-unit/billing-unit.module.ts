import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BillingUnitService } from './billing-unit.service';
import { BillingUnitController } from './billing-unit.controller';
import { billingUnitSchema,billingUnit } from 'src/app/schema';

@Module({
    imports:[
        MongooseModule.forFeature([{name:billingUnit.name,schema:billingUnitSchema}]),   
    ],
    controllers:[BillingUnitController],
    providers:[BillingUnitService],
    exports:[MongooseModule]
})
export class BillingUnitModule {}
