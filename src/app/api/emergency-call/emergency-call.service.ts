import { Injectable } from '@nestjs/common';
import { EmergencyCallDto } from './emergency-call.dto';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';

@Injectable()
export class EmergencyCallService {
  constructor(private readonly msg91Service: Msg91Service) {}

  async sendEmergencyCallSms(payload: EmergencyCallDto) {
    const { LINK, family_person_name, patient_name, phone } = payload;
  
    try {
      const [err, data] = await this.msg91Service.sendSmsMessage({
        trigger: 'medical_emergency_call',
        language: 'en',
        placeholders: {
          family_person_name: family_person_name,
          patient_name: patient_name,
          LINK: LINK,
        },
        mobile: phone,
      });
  
      if (err) {
        throw err;
      }
  
      const cleanResponse = {
        success: true,
        message: 'Emergency call SMS sent successfully',
        data: {
          messageId: data?.messageId || null,
          status: data?.status || null,
        }
      };
  
      return cleanResponse;
    } catch (error) {
      return {
        success: false,
        message: 'Failed to send emergency call SMS',
        error: error.message,
      };
    }
  }
}