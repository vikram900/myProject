import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Survey, SurveySchema } from 'src/app/schema/survey.schema';
import { SurveyResponse, SurveyResponseSchema } from 'src/app/schema/survey-response.schema';
import { SurveyService } from './survey.service';
import { SurveyResponseService } from './survey-response.service';
import { SurveyController } from './survey.controller';
import { SurveyResponseController } from './survey-response.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Survey.name, schema: SurveySchema },
      { name: SurveyResponse.name, schema: SurveyResponseSchema },
    ]),
  ],
  controllers: [SurveyController, SurveyResponseController],
  providers: [SurveyService, SurveyResponseService],
  exports: [SurveyService, SurveyResponseService],
})
export class SurveyModule {}

