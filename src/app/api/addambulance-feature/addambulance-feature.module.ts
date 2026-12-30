import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ambulanceFeature, ambulanceFeatureSchema } from 'src/app/schema';
import { AddambulanceFeatureController } from './addambulance-feature.controller';
import { AddambulanceFeatureService } from './addambulance-feature.service';

@Module({
    imports:[
        MongooseModule.forFeature([{name:ambulanceFeature.name, schema:ambulanceFeatureSchema}])

    ],
    controllers:[AddambulanceFeatureController],
    providers:[AddambulanceFeatureService],
    exports:[AddambulanceFeatureService]
})
export class AddambulanceFeatureModule {}
