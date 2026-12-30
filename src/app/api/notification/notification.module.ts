import { Module } from '@nestjs/common';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';
import { VideoCall,VideoCallSchema ,ShortUrl,ShortUrlSchema} from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VideoCall.name, schema: VideoCallSchema },
      { name: ShortUrl.name, schema: ShortUrlSchema },
    ]),
  ],
  controllers: [NotificationController],
  providers: [NotificationService]
})
export class NotificationModule {}
