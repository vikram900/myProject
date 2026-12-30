import { Module } from '@nestjs/common';
import { FeedbackController } from './feedback.controller';
import { FeedbackService } from './feedback.service';
import { Feedback,FeedbackSchema} from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';
@Module({
  imports:[MongooseModule.forFeature([
    {
      name:Feedback.name,
      schema:FeedbackSchema
    }
  ])],
  controllers: [FeedbackController],
  providers: [FeedbackService]
})
export class FeedbackModule {}
