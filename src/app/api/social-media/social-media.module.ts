import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Media, MediaSchema } from 'src/app/schema/media.schema';
import { SocialMediaController } from './social-media.controller';
import { SocialMediaService } from './social-media.service';
import { FileUploadService } from '@app/common';

@Module({
  imports: [MongooseModule.forFeature([{ name: Media.name, schema: MediaSchema }])],
  controllers: [SocialMediaController],
  providers: [SocialMediaService, FileUploadService],
})
export class SocialMediaModule {} 