import { Module } from '@nestjs/common';
import { EmotionController } from './emotion.controller';
import { EmotionService } from './emotion.service';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Emotion, EmotionSchema } from './schema/emotion.schema';
import { AzureFaceService } from './services/azure-face.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forFeature([{ name: Emotion.name, schema: EmotionSchema }]),
  ],
  controllers: [EmotionController],
  providers: [EmotionService, AzureFaceService],
})
export class EmotionModule {} 