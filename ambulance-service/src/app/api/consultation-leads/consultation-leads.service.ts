import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConsultationLead } from './schemas/consultation-lead.schema';
import { CreateConsultationLeadDto, ConsultationLeadGetAll, UpdateConsultationLeadStatusDto } from './dto';
import { v4 as uuid } from 'uuid';
import { USER } from 'src/app/schema';
import { roleType } from 'src/app/schema/user.schema';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
import { TwilioService } from 'src/app/services/twilio/twilio.service';
import {
  NEW_LEAD_CONSULTATION
} from '../../constants';
@Injectable()
export class ConsultationLeadsService {
  private readonly logger = new Logger(ConsultationLeadsService.name);

  constructor(
    @InjectModel(ConsultationLead.name)
    private readonly consultationLeadModel: Model<ConsultationLead>,
    @InjectModel(USER.name)
    private readonly userModel: Model<USER>,
    private readonly _msg91Service: Msg91Service,
    private readonly twilioService: TwilioService
  ) { }

  async create(createConsultationLeadDto: CreateConsultationLeadDto) {
    try {
      // Check if doctor exists
      let doctor = await this.userModel.findOne({ phoneNumber: createConsultationLeadDto.doctor_phone });
      if (!doctor) {
        // Create doctor user
        doctor = await this.userModel.create({
          userId: uuid(),
          phoneNumber: createConsultationLeadDto.doctor_phone,
          email: createConsultationLeadDto.doctor_email,
          role: roleType.DOCTOR,
          createdOn: new Date(),
          modifiedOn: new Date()
        });
      }

// Normalize mobile number
const number = createConsultationLeadDto?.patient_phone?.replace(/\s+/g, '');
const pateint_number = number?.startsWith('+91')
    ? number
    : `+91${number}`;

      const [err] = await this._msg91Service.sendSmsMessage({
        trigger: NEW_LEAD_CONSULTATION,
        language: "en",
        mobile: pateint_number
      });


      await this.twilioService.sendSms(pateint_number,'Thank you for Choosing Docty for your Health. We have received your request. We\'ll confirm your appointment shortly.').catch(err => {
        this.logger.error('Failed to send SMS to center manager', err);
      });
      
      if (err) {
        // Normalize mobile number
const cleanedNumber = createConsultationLeadDto?.center_manager?.replace(/\s+/g, '');
const mobileNumber = cleanedNumber?.startsWith('+91')
    ? cleanedNumber
    : `+91${cleanedNumber}`;
        await this.twilioService.sendSms(mobileNumber, 'Hi, You have a new consultation request. Login to check details. DOCTY');
    }

  
      // Check if patient exists
      let patient = await this.userModel.findOne({ phoneNumber: createConsultationLeadDto.patient_phone });
      if (!patient) {
        // Create patient user
        patient = await this.userModel.create({
          userId: uuid(),
          phoneNumber: createConsultationLeadDto.patient_phone,
          role: roleType.PATIENT,
          createdOn: new Date(),
          modifiedOn: new Date()
        });
      }

      const createdLead = new this.consultationLeadModel({
        consultationLeadId: uuid(),
        ...createConsultationLeadDto,
      });
      await createdLead.save();
      return { status: 'ok' };
    } catch (error) {
      this.logger.error('Failed to create consultation lead', error);
      throw error;
    }
  }

  async get(model: ConsultationLeadGetAll) {
    let { pageNumber = 1, pageSize = 10, search = '', doctorname, status, date } = model;

    pageNumber = Number(pageNumber);
    pageSize = Number(pageSize);

    const pipeline: any[] = [];

    // Build match conditions
    const matchConditions: any = {};

    // Doctor name filter
    if (doctorname && doctorname.trim() !== '') {
      // Escape special regex characters and create a flexible search pattern
      const escapedDoctorname = doctorname.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      matchConditions.doctor_name = { $regex: escapedDoctorname, $options: 'i' };
    }

    // Status filter
    if (status && status.trim() !== '') {
      matchConditions.status = status;
    }

    // Date filter - filter by slot_start date
    if (date && date.trim() !== '') {
      const dateStr = date.trim();
      // Create start and end of day for the given date
      const startOfDay = new Date(dateStr);
      startOfDay.setHours(0, 0, 0, 0);
      
      const endOfDay = new Date(dateStr);
      endOfDay.setHours(23, 59, 59, 999);

      matchConditions.slot_start = {
        $gte: startOfDay,
        $lte: endOfDay
      };
    }

    // Search filter (existing) - exclude doctor_name if doctorname filter is applied
    if (search && search.trim() !== '') {
      const searchFields: any[] = [
        { patient_name: { $regex: search, $options: 'i' } },
        { patient_phone: { $regex: search, $options: 'i' } },
        { doctor_email: { $regex: search, $options: 'i' } },
      ];

      // Only include doctor_name in search if doctorname filter is not provided
      if (!doctorname || doctorname.trim() === '') {
        searchFields.push({ doctor_name: { $regex: search, $options: 'i' } } as any);
      }

      matchConditions.$or = searchFields;
    }

    // Add match stage if there are any conditions
    if (Object.keys(matchConditions).length > 0) {
      pipeline.push({ $match: matchConditions });
    }

    const skip = (pageNumber - 1) * pageSize;

    pipeline.push({
      $facet: {
        total: [{ $count: 'count' }],
        data: [{ $skip: skip }, { $limit: pageSize }],
      },
    });

    const [result] = await this.consultationLeadModel.aggregate(pipeline);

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
      const bookings = await this.consultationLeadModel.find(query).exec();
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
  async getById(consultationLeadId: string) {
    try {
      const booking = await this.consultationLeadModel.findOne({ consultationLeadId }).exec();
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

  async updateStatus(consultationLeadId: string, dto: UpdateConsultationLeadStatusDto) {
    const { status, booking_id } = dto;
    if (status === 'Paid' && !dto.booking_id) {
      throw new Error('booking_id is required when status is Paid');
    }
    const update: any = { status };
    if (status === 'Paid') {
      update.booking_id = dto.booking_id;
      update.paidAt = new Date();
    } else if (status === 'Cancelled') {
      update.booking_id = undefined;
      update.paidAt = undefined;
    } else if (status === 'Pending') {
      update.booking_id = undefined;
      update.paidAt = undefined;
    }
    const result = await this.consultationLeadModel.findOneAndUpdate(
      { consultationLeadId },
      update,
      { new: true }
    );
    if (!result) {
      throw new Error('Consultation lead not found');
    }
    return { status: 'ok', updated: result };
  }

}
