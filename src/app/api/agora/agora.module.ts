import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AgoraController } from './agora.controller';
import { MeetingsApiController } from './meetings-api.controller';
import { AgoraService } from './agora.service';
import { FamilymemberService } from 'src/app/services/familymember/familymember.service';

@Module({
  imports: [MongooseModule.forFeature()],
  controllers: [AgoraController, MeetingsApiController],
  providers: [AgoraService, FamilymemberService],
  exports: [MongooseModule, AgoraService],
})

export class AgoraModule {}
