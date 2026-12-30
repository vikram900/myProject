import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConsultationEmotion } from '../consultation-emotion/dto';
import { CreateConsultationEmotionDto,ConsultationEmotionGetAll } from './dto';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
import { TwilioService } from 'src/app/services/twilio/twilio.service';

@Injectable()
export class ConsultationEmotionService {
  private readonly logger = new Logger(ConsultationEmotionService.name);

  constructor(
    @InjectModel(ConsultationEmotion.name)
    private readonly consultationEmotionModel: Model<ConsultationEmotion>,
    private readonly _msg91Service: Msg91Service,
    private readonly twilioService: TwilioService
  ) {}

  async create(dto: CreateConsultationEmotionDto) {
    try {
      const consultationEmotion = new this.consultationEmotionModel({
        consultationEmotionId: uuid(),
        ...dto,
      });
      const [err] = await this._msg91Service.sendSmsMessage({
        trigger: "new_lead_consultation",
        language: "en",
        mobile: dto?.center_manager
      });
      const mobileNumber = dto?.center_manager?.startsWith('+91')
      ? dto.center_manager
      : `+91${dto.center_manager}`;
      await this.twilioService.sendSms(mobileNumber,'Thank you for Choosing Docty for your Health. We have received your request. We\'ll confirm your appointment shortly.').catch(err => {
        this.logger.error('Failed to send SMS to center manager', err);
      });
      if (err) {

    
        await this.twilioService.sendSms(mobileNumber, 'You have new consultation Request');
    }
    
      await consultationEmotion.save();
      return { status: 'ok' };
    } catch (error) {
      this.logger.error('Error creating consultation emotion:', error);
      throw error;
    }
  }

  async getAveragesByConsultationId(consultation_id: string) {
    try {
      const docs = await this.consultationEmotionModel.find({ consultation_id });
      if (!docs.length) {
        return { consultation_id, count: 0, averages: null };
      }
      const sums = {
        angry: 0,
        disgust: 0,
        fear: 0,
        happy: 0,
        sad: 0,
        surprise: 0,
        neutral: 0,
        cry_confidence: 0,
      };
      for (const doc of docs) {
        sums.angry += doc.emotion_scores.angry;
        sums.disgust += doc.emotion_scores.disgust;
        sums.fear += doc.emotion_scores.fear;
        sums.happy += doc.emotion_scores.happy;
        sums.sad += doc.emotion_scores.sad;
        sums.surprise += doc.emotion_scores.surprise;
        sums.neutral += doc.emotion_scores.neutral;
        sums.cry_confidence += doc.cry_confidence;
      }
      const count = docs.length;
      const averages = {
        angry: sums.angry / count,
        disgust: sums.disgust / count,
        fear: sums.fear / count,
        happy: sums.happy / count,
        sad: sums.sad / count,
        surprise: sums.surprise / count,
        neutral: sums.neutral / count,
        cry_confidence: sums.cry_confidence / count,
      };
      return { consultation_id, count, averages };
    } catch (error) {
      this.logger.error('Error getting averages for consultation_id:', error);
      throw error;
    }

    
  }

  async get(model: ConsultationEmotionGetAll) {
    let { pageNumber = 1, pageSize = 10, search = '' } = model;

    pageNumber = Number(pageNumber);
    pageSize = Number(pageSize);

    const pipeline: any[] = [];

    // Add search if provided
    if (search.trim() !== '') {
      pipeline.push({
        $match: {
          $or: [
            { patient_name: { $regex: search, $options: 'i' } },
            { patient_phone: { $regex: search, $options: 'i' } },
            { doctor_name: { $regex: search, $options: 'i' } },
            { doctor_email: { $regex: search, $options: 'i' } },
          ],
        },
      });
    }

    const skip = (pageNumber - 1) * pageSize;

    pipeline.push({
      $facet: {
        total: [{ $count: 'count' }],
        data: [{ $skip: skip }, { $limit: pageSize }],
      },
    });

    const [result] = await this.consultationEmotionModel.aggregate(pipeline);

    return {
      items: result?.data || [],
      total: result?.total?.[0]?.count || 0,
      pageNumber,
      pageSize,
    };
  }

    /**
   * Get all consultation bookings by user_id or phone
   * @param identifier user_id or phone
   */
    async getByUser(identifier: { user_id?: string; phone?: string }) {
      try {
        if (!identifier.user_id && !identifier.phone) {
          throw new Error('user_id or phone must be provided');
        }
        const query: any = {};
        if (identifier.user_id) query.user_id = identifier.user_id;
        if (identifier.phone) query.patient_phone = identifier.phone;
        const bookings = await this.consultationEmotionModel.find(query).exec();
        return {
          success: true,
          message: 'consultation bookings retrieved successfully',
          data: bookings,
        };
      } catch (error) {
        this.logger.error('Error retrieving consultation bookings by user:', error);
        throw error;
      }
    }
  
    /**
     * Get a consultation booking by its id
     */
    async getById(consultationEmotionId: string) {
      try {
        const booking = await this.consultationEmotionModel.findOne({ consultationEmotionId }).exec();
        if (!booking) {
          return {
            success: false,
            message: 'consultation booking not found',
            data: null,
          };
        }
        return {
          success: true,
          message: 'consultation booking retrieved successfully',
          data: booking,
        };
      } catch (error) {
        this.logger.error('Error retrieving consultation booking by id:', error);
        throw error;
      }
    }

}
function uuid(): any {
  throw new Error('Function not implemented.');
}

