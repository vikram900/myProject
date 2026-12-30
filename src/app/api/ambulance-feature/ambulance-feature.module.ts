import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ambulanceFeatureList,ambulanceFeatureListSchema, ambulanceType, ambulanceTypeSchema } from 'src/app/schema';
import { AmbulanceFeatureController } from './ambulance-feature.controller';
import { AmbulanceFeatureService } from './ambulance-feature.service';

@Module({
    imports:[
        MongooseModule.forFeature([
            {name:ambulanceFeatureList.name,schema:ambulanceFeatureListSchema},
            {name:ambulanceType.name,schema:ambulanceTypeSchema},
        ])
    ],
    controllers:[AmbulanceFeatureController],
    providers:[AmbulanceFeatureService],
    exports:[MongooseModule]
})
export class AmbulanceFeatureModule {}
