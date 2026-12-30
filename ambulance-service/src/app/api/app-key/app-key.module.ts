import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppKeyController } from './app-key.controller';
import { AppKeyService } from './app-key.service';
import { AppKey,AppKeySchema } from 'src/app/schema';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports:[
   MongooseModule.forFeature([{name:AppKey.name,schema:AppKeySchema}]),
   ConfigModule.forRoot()
  ],
  controllers: [AppKeyController],
  providers: [AppKeyService],
  exports:[MongooseModule]
})
export class AppKeyModule {}
