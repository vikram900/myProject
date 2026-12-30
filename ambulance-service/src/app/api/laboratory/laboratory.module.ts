import { Module } from '@nestjs/common';
import { LaboratoryController } from './laboratory.controller';
import { LaboratoryService } from './laboratory.service';
import { Laboratory,LaboratorySchema } from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports :[MongooseModule.forFeature([{name:Laboratory.name,schema:LaboratorySchema}])],
  controllers: [LaboratoryController],
  providers: [LaboratoryService]
})
export class LaboratoryModule {}


