import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Emotion } from './schema/emotion.schema';
import { EmotionResultDto } from './dto/emotion-result.dto';
import { AzureFaceService } from './services/azure-face.service';

@Injectable()
export class EmotionService {
  constructor(
    private config: ConfigService,
    @InjectModel(Emotion.name) private emotionModel: Model<Emotion>,
    private azureFaceService: AzureFaceService,
  ) {}

  async analyseByUrl(imageUrl: string) {
    return this.azureFaceService.analyseByUrl(imageUrl);
  }

  async saveEmotionResult(dto: EmotionResultDto) {
    const { consultation_id, analysed_at, emotion_scores } = dto;
    return this.emotionModel.create({
      consultation_id,
      analysed_at,
      ...emotion_scores,
    });
  }

  async getSessionEmotionSummary(consultationId: string) {
    const rows = await this.emotionModel.find({ consultation_id: consultationId });
    const summary = {
      happy: 0, sad: 0, terrified: 0, crying: 0, surprised: 0, neutral: 0,
    };
    for (const row of rows) {
      summary.happy += row.happy;
      summary.sad += row.sad;
      summary.terrified += row.terrified;
      summary.crying += row.crying;
      summary.surprised += row.surprised;
      summary.neutral += row.neutral;
    }
    const totalFrames = rows.length;
    if (totalFrames > 0) {
      Object.keys(summary).forEach(key => {
        summary[key] = parseFloat(((summary[key] / totalFrames) * 100).toFixed(2));
      });
    }
    return {
      consultation_id: consultationId,
      total_frames: totalFrames,
      summary,
    };
  }
} 