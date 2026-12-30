import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AmbulanceTypeController } from './ambulance-type.controller';
import { AmbulanceTypeService } from './ambulance-type.service';
import { ambulanceType,ambulanceTypeSchema } from 'src/app/schema';


@Module({
    imports:[
        MongooseModule.forFeature([{name:ambulanceType.name,schema:ambulanceTypeSchema}])
    ],
    controllers:[AmbulanceTypeController],
    providers:[AmbulanceTypeService],
    exports:[MongooseModule]
})
export class AmbulanceTypeModule {}
