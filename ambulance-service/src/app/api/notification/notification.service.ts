import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
import { SendNotificationDto, CallLinkDto, CallLinkCreateDto } from './dto';
import { MEDICAL_EMERGENCY_CALL } from 'src/app/constants';
import { VideoCall,ShortUrl } from 'src/app/schema';
import { Model } from 'mongoose';
import * as moment from 'moment'
import {v4 as uuid } from 'uuid'
@Injectable()
export class NotificationService {
  constructor(
    private readonly msg91: Msg91Service,
    @InjectModel(VideoCall.name) private readonly videoCallModel: Model<VideoCall>,
    @InjectModel(ShortUrl.name) private readonly ShortUrlModel: Model<ShortUrl>,
  ) { }

  async sendNoti(model: SendNotificationDto) {
    const [err] = await this.msg91.sendSmsMessage(model);
    if (err) throw new BadRequestException(err.message);
    return { status: 'ok' };
  }


  // async processCallLinks(callLinkDto: CallLinkDto): Promise<any> {
  //   try {
  //     const familyMembers = callLinkDto.familyMember;

  //     if (!Array.isArray(familyMembers)) {
  //       throw new Error('Invalid data structure: familyMember should be an array');
  //     }

  //     for (const item of familyMembers) {
  //       console.log(item.phone, "phone is here");
  //       if (!item.phone) {
  //         console.error('Phone number is missing for item:', item);
  //         continue;
  //       }
  //        console.log(item.phone,"data is herereer===========")
  //       await this.msg91.sendSmsMessage({
  //         trigger: MEDICAL_EMERGENCY_CALL,
  //         mobile: item.phone,
  //         placeholders: {
  //           family_person_name: item.family_person_name,
  //           patient_name: item.patient_name,
  //           LINK: item.call_room_link
  //         },
  //         language: 'en',
  //       });
  //     }

  //     return familyMembers;
  //   } catch (error) {
  //     console.error('Error in processCallLinks:', error);
  //     throw new Error(`Failed to process call links: ${error.message}`);
  //   }
  // }

  // async processCallLinks(callLinkDto: CallLinkDto): Promise<any> {
  //   try {
  //     const familyMembers = callLinkDto.familyMember;

  //     if (!Array.isArray(familyMembers)) {
  //       throw new Error('Invalid data structure: familyMember should be an array');
  //     }

  //     for (const item of familyMembers) {
  //       console.log(item.phone, "phone is here");

  //       if (!item.phone) {
  //         console.error('Phone number is missing for item:', item);
  //         continue;
  //       }

  //       const mobile = item.phone;
  //       const family_person_name = item.family_person_name;
  //       const patient_name = item.patient_name;
  //       const LINK = item.call_room_link;

  //       const smsPayload: SendNotificationDto = {
  //         trigger: MEDICAL_EMERGENCY_CALL,
  //         mobile,
  //         placeholders: {
  //           family_person_name,
  //           patient_name,
  //           LINK
  //         },
  //         language: 'en',
  //       };

  //       await this.sendNoti(smsPayload); 
  //     }

  //     return familyMembers;
  //   } catch (error) {
  //     console.error('Error in processCallLinks:', error);
  //     throw new Error(`Failed to process call links: ${error.message}`);
  //   }
  // }

  async VideoCallCreate(model: CallLinkCreateDto) {
    // const baseurl =    'https://chat-backend.docty.life/notification/short-url/'
    // const baseurl2 =    '/video-call?room='

    const mappedModel = model.payload;

     
    const mappedPlaceholders = mappedModel.map((item: any) => {
      const { phone,call_room_link, ...rest } = item
      return {
        placeholders: { ...rest, LINK: `${call_room_link}` },
        mobile: phone
      }
    });


    const payload = {
      payload: mappedPlaceholders,
      trigger: MEDICAL_EMERGENCY_CALL,
      language: "en"
    };
    
    const data = await this.msg91.sendSmsMessages(payload);
    
    await Promise.all(mappedModel.map((item) => (this.videoCallModel.create(item))))

    return data
  }

  async getByShortUrlId(shortUrlId: string) {
    try {
      const data = await this.ShortUrlModel.findOne({
        shortUrlId,
        isDeleted: false,
        expiresAt: { $gt: new Date() }
      });

      if (!data) {
        throw new BadRequestException('Short URL not found or expired');
      }

      return {
        message: 'Short URL data retrieved successfully',
        data: data
      };
    } catch (error) {
      throw error;
    }
  }

}


