import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DentalBooking, DentalToken, DentalTokenDocument } from 'src/app/schema';
import { CreateDentalBookingDto, DentalBookingGetAll, UpdateDentalBookingStatusDto } from './dto';
import { v4 as uuid } from 'uuid';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
import { TwilioService } from 'src/app/services/twilio/twilio.service';
import { NEW_DENTAL_LEAD } from 'src/app/constants';

@Injectable()
export class DentalBookingService {
  private readonly logger = new Logger(DentalBookingService.name);

  constructor(
    @InjectModel(DentalBooking.name)
    private readonly dentalBookingModel: Model<DentalBooking>,
    @InjectModel(DentalToken.name)
    private readonly dentalTokenModel: Model<DentalTokenDocument>,
    private readonly _msg91Service: Msg91Service,
    private readonly twilioService: TwilioService
  ) {}

  async generateToken(doctorId: string, branch: string): Promise<number> {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Set start time to 7 AM local time
    const start = new Date(today);
    start.setHours(7, 0, 0, 0);
    
    // Set end time to 4 PM local time
    const end = new Date(today);
    end.setHours(16, 0, 0, 0);
    if (now < start || now > end) {
      throw new BadRequestException('Token generation allowed only between 7 AM to 4 PM');
    }
  
    // Format date as YYYY-MM-DD for database
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  
    // Check if document exists
    const existingDoc = await this.dentalTokenModel.findOne({
      doctor_id: doctorId,
      branch: branch,
      date: todayStr
    });
  
    if (!existingDoc) {
      // Create new document with last_token: 100, then increment to 101
      const newDoc = await this.dentalTokenModel.create({
        doctor_id: doctorId,
        branch: branch,
        date: todayStr,
        last_token: 100
      });
      // Increment to get 101
      newDoc.last_token = 101;
      await newDoc.save();
      return 101;
    }
  
    // Document exists, just increment
    const counter = await this.dentalTokenModel.findOneAndUpdate(
      { doctor_id: doctorId, branch: branch, date: todayStr },
      { $inc: { last_token: 1 } },
      { new: true }
    );
  
    return counter.last_token;
  }

  async create(dto: CreateDentalBookingDto) {
    try {
      
       // Normalize mobile number
       const cleanedNumber = dto?.center_manager?.replace(/\s+/g, '');
       const mobileNumber = cleanedNumber?.startsWith('+91')
           ? cleanedNumber
           : `+91${cleanedNumber}`;

      const [err] = await this._msg91Service.sendSmsMessage({
        trigger: NEW_DENTAL_LEAD,
        language: "en",
        mobile: mobileNumber
      });

      await this.twilioService.sendSms(mobileNumber,'Thank you for Choosing Docty for your Health. We have received your request. We\'ll confirm your appointment shortly.').catch(err => {
        this.logger.error('Failed to send SMS to center manager', err);
      });
      
      if (err) {

        await this.twilioService.sendSms(mobileNumber, 'Hi, You have a new dental service request. Login to check the details. DOCTY');
    }

    const dentalBookingId = uuid();
    let token: number | undefined;

    if (dto.generate_token === true) {
      token = await this.generateToken(
        dto.doctor_id,
        dto.branch
      );
    }

    const dentalBooking = new this.dentalBookingModel({
      ...dto,
      dentalBookingId,
      token,
    });

      await dentalBooking.save();
      return { status: 'ok' };
    } catch (error) {
      this.logger.error('Error creating dental booking:', error);
      throw error;
    }
  }

  async get(model: DentalBookingGetAll) {
    try {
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
      
      // Search filter (existing) - exclude doctor_name if doctorname filter is applied
      if (search && search.trim() !== '') {
        const searchFields: any[] = [
          { name: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { doctor_phone: { $regex: search, $options: 'i' } },
          { clinic_name: { $regex: search, $options: 'i' } },
          { service_name: { $regex: search, $options: 'i' } },
        ];
        
        // Only include doctor_name in search if doctorname filter is not provided
        if (!doctorname || doctorname.trim() === '') {
          searchFields.push({ doctor_name: { $regex: search, $options: 'i' } } as any);
        }
        
        matchConditions.$or = searchFields;
      }
      
      // Status filter
      if (status && status.trim() !== '') {
        matchConditions.status = status;
      }
      
      // Date filter
      if (date && date.trim() !== '') {
        matchConditions.date = date;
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
      const [result] = await this.dentalBookingModel.aggregate(pipeline);
      return {
        success: true,
        message: 'Dental bookings retrieved successfully',
        data: {
          items: result?.data || [],
          total: result?.total?.[0]?.count || 0,
          pageNumber,
          pageSize,
        },
      };
    } catch (error) {
      this.logger.error('Error retrieving dental bookings:', error);
      throw error;
    }
  }

    async getByUser(identifier: { user_id?: string; phone?: string }) {
      try {
        if (!identifier.user_id && !identifier.phone) {
          throw new Error('user_id or phone must be provided');
        }
        const query: any = {};
        if (identifier.user_id) query.user_id = identifier.user_id;
        if (identifier.phone) query.phone = identifier.phone;
        const bookings = await this.dentalBookingModel.find(query).exec();
        return {
          success: true,
          message: 'dental bookings retrieved successfully',
          data: bookings,
        };
      } catch (error) {
        this.logger.error('Error retrieving dental bookings by user:', error);
        throw error;
      }
    }
  
    async getById(dentalBookingId: string) {
      try {
        const booking = await this.dentalBookingModel.findOne({ dentalBookingId }).exec();
        if (!booking) {
          return {
            success: false,
            message: 'dental booking not found',
            data: null,
          };
        }
        return {
          success: true,
          message: 'dental booking retrieved successfully',
          data: booking,
        };
      } catch (error) {
        this.logger.error('Error retrieving dental booking by id:', error);
        throw error;
      }
    }

    async updateStatus(dentalBookingId: string, dto: UpdateDentalBookingStatusDto) {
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
      const result = await this.dentalBookingModel.findOneAndUpdate(
        { dentalBookingId },
        update,
        { new: true }
      );
      if (!result) {
        throw new Error('dental lead not found');
      }
      return { status: 'ok', updated: result };
    }
}
