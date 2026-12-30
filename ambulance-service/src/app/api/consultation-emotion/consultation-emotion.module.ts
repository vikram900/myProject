import { Module } from '@nestjs/common';
import { ConsultationEmotionService } from './consultation-emotion.service';
import { ConsultationEmotionController } from './consultation-emotion.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { ConsultationEmotionSchema,ConsultationEmotion } from './dto';

@Module({
  imports:[MongooseModule.forFeature([{name:ConsultationEmotion.name,schema:ConsultationEmotionSchema}])],
  providers: [ConsultationEmotionService],
  controllers: [ConsultationEmotionController]
})
export class ConsultationEmotionModule {}
