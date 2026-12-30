import { Body, Controller, Post, Get, Query } from '@nestjs/common';
import { EmotionService } from './emotion.service';
import { EmotionDto } from './emotion.dto';
import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

@Controller('api/emotion')
export class EmotionController {
  constructor(private readonly emotionSvc: EmotionService) {}

  @Post()
  async detect(@Body() body: EmotionDto) {
    await validateOrReject(plainToInstance(EmotionDto, body));
    const { emotion_scores } = await this.emotionSvc.analyseByUrl(body.image_url);
    const analysed_at = new Date();
    await this.emotionSvc.saveEmotionResult({
      consultation_id: body.consultation_id,
      analysed_at,
      emotion_scores,
    });
    return {
      consultation_id: body.consultation_id,
      emotion_scores,
      analysed_at: analysed_at.toISOString(),
    };
  }

  @Get('summary')
  async getSummary(@Query('consultation_id') consultation_id: string) {
    return this.emotionSvc.getSessionEmotionSummary(consultation_id);
  }
} 