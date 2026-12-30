import { Module } from '@nestjs/common';
import { ConfigModule,ConfigService } from '@nestjs/config';
import { StateController } from './state.controller';
import { StateService } from './state.service';
import { MongooseModule } from '@nestjs/mongoose';
import { State,StateSchema } from 'src/app/schema';


@Module({
      imports:[
            MongooseModule.forFeature([{name:State.name,schema:StateSchema}]),   
        ],
        controllers:[StateController],
        providers:[StateService],
        exports:[MongooseModule]
})
export class StateModule {}
