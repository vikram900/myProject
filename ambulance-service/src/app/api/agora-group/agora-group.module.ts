import { Module } from '@nestjs/common';
import { AgoraGroupService } from './agora-group.service';
import { AgoraGroupController } from './agora-group.controller';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [HttpModule, ConfigModule],
  providers: [AgoraGroupService],
  controllers: [AgoraGroupController],
  exports: [AgoraGroupService],
})
export class AgoraGroupModule {}
