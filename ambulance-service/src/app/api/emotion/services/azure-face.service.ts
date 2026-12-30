import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class AzureFaceService {
  private endpoint: string;
  private key: string;
  constructor(private config: ConfigService) {
    this.endpoint = `${this.config.get('AZURE_FACE_ENDPOINT')}face/v1.0/detect`;
    this.key = this.config.get('AZURE_FACE_KEY');
  }

  async analyseByUrl(imageUrl: string) {
    try{
      const { data: imgBuffer } = await axios.get<ArrayBuffer>(imageUrl, {
      responseType: 'arraybuffer',
    });
    const res = await axios.post(
      `${this.endpoint}?returnFaceAttributes=emotion`,
      Buffer.from(imgBuffer),
      {
        headers: {
          'Ocp-Apim-Subscription-Key': this.key,
          'Content-Type': 'application/octet-stream',
        },
      },
    );
    if (!res.data.length) throw new Error('No face detected');
    const emotionScores = res.data[0].faceAttributes.emotion;
    return {
      emotion_scores: {
        happy: emotionScores.happiness,
        sad: emotionScores.sadness,
        terrified: emotionScores.fear,
        crying: emotionScores.anger + emotionScores.sadness,
        surprised: emotionScores.surprise,
        neutral: emotionScores.neutral,
      },
      raw_emotions: emotionScores,
    };
    }catch(err){
      throw err
    }
  }
} 