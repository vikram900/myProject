import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ChatGroup,ChatGroupSchema,ChatMessage,ChatMessageSchema ,UserData,UserSchema} from 'src/app/schema';
import { AgoraChatController } from './agora-chat.controller';
import { AgoraChatService } from './agora-chat.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: ChatGroup.name, schema: ChatGroupSchema },{name:ChatMessage.name,schema:ChatMessageSchema},{name:UserData.name,schema:UserSchema}])],
  controllers:[AgoraChatController],
  providers:[AgoraChatService],
  exports: [MongooseModule], 
})
export class AgoraChatModule {}
