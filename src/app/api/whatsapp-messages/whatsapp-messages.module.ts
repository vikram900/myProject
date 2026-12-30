import { Module } from '@nestjs/common';
import { WhatsappMessagesController } from './whatsapp-messages.controller';
import { WhatsappMessagesService } from './whatsapp-messages.service';

@Module({
  controllers: [WhatsappMessagesController],
  providers: [WhatsappMessagesService]
})
export class WhatsappMessagesModule {}
