import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class ConsultationEmotion extends Document {
    @Prop({ required: true })
    consultationEmotionId: string;
    @Prop({ required: true })
    consultation_id: string;

    @Prop({ required: true })
    emotion_time: string;

    @Prop({ required: true })
    dominant_emotion: string;

    @Prop({ required: false })
    center_manger: string;

    @Prop({ required: true })
    processing_time: number;
    @Prop({ required: true, default: true })
    is_crying: boolean;
    @Prop({ required: true, default: true })
    cry_confidence: number
    @Prop({ type: Object, required: true })
    emotion_scores: {
        angry: number;
        disgust: number;
        fear: number;
        happy: number;
        sad: number;
        surprise: number;
        neutral: number;
    };
}


export const ConsultationEmotionSchema = SchemaFactory.createForClass(ConsultationEmotion); 