import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { NotificationSoundController } from './notification-sound.controller';
import { NotificationSoundService } from './notification-sound.service';
import { NotificationSound, NotificationSoundSchema } from 'src/app/schema/notification-sound.schema';
import { FileUploadService } from 'libs/common/src/file-upload/file-upload.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: NotificationSound.name, schema: NotificationSoundSchema },
    ]),
  ],
  controllers: [NotificationSoundController],
  providers: [NotificationSoundService, FileUploadService],
  exports: [NotificationSoundService],
})
export class NotificationSoundModule {}
