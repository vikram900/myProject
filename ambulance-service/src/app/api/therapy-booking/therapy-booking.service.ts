import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TherapyBooking } from './schemas/therapy-booking.schema';
import { TherapyToken, TherapyTokenDocument } from 'src/app/schema';
import { CreateTherapyBookingDto, TherapyBookingGetAll } from './dto';
import { v4 as uuid } from 'uuid';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
import { TwilioService } from 'src/app/services/twilio/twilio.service';
import { NEW_THERAPY_LEADS } from 'src/app/constants';

@Injectable()
export class TherapyBookingService {
  private readonly logger = new Logger(TherapyBookingService.name);

  constructor(
    @InjectModel(TherapyBooking.name)
    private readonly therapyBookingModel: Model<TherapyBooking>,
    @InjectModel(TherapyToken.name)
    private readonly therapyTokenModel: Model<TherapyTokenDocument>,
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
    const existingDoc = await this.therapyTokenModel.findOne({
      doctor_id: doctorId,
      branch: branch,
      date: todayStr
    });
  
    if (!existingDoc) {
      // Create new document with last_token: 100, then increment to 101
      const newDoc = await this.therapyTokenModel.create({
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
    const counter = await this.therapyTokenModel.findOneAndUpdate(
      { doctor_id: doctorId, branch: branch, date: todayStr },
      { $inc: { last_token: 1 } },
      { new: true }
    );
  
    return counter.last_token;
  }

  async create(dto: CreateTherapyBookingDto) {
    try {
      const therapyBookingId = uuid();
      let token: number | undefined;

      if (dto.generate_token === true) {
        token = await this.generateToken(
          dto.doctor_id,
          dto.branch
        );
      }

      const therapyBooking = new this.therapyBookingModel({
        ...dto,
        therapyBookingId,
        token,
      });

      // Normalize mobile number
const cleanedNumber = dto?.center_manager?.replace(/\s+/g, '');
const mobileNumber = cleanedNumber?.startsWith('+91')
    ? cleanedNumber
    : `+91${cleanedNumber}`;

// Send with Msg91
const [err] = await this._msg91Service.sendSmsMessage({
    trigger: NEW_THERAPY_LEADS,
    language: "en",
    mobile: mobileNumber
});

await this.twilioService.sendSms(mobileNumber,'Thank you for Choosing Docty for your Health. We have received your request. We\'ll confirm your appointment shortly.').catch(err => {
  this.logger.error('Failed to send SMS to center manager', err);
});

// If Msg91 fails, fallback to Twilio
if (err) {
    await this.twilioService.sendSms(
        mobileNumber,
        'Hi, You have a new physiotherapy request. Login to check the details. DOCTY'
    );
}

    //   const [err] = await this._msg91Service.sendSmsMessage({
    //     trigger: NEW_THERAPY_LEADS,
    //     language: "en",
    //     mobile: dto?.center_manager
    //   });
      
    //   if (err) {
    //     const mobileNumber = dto?.center_manager?.startsWith('+91')
    //         ? dto.center_manager
    //         : `+91${dto.center_manager}`;
    
    //     await this.twilioService.sendSms(mobileNumber, 'Hi, You have a new physiotherapy request. Login to check the details. DOCTY');
    // }
    

      const savedTherapyBooking = await therapyBooking.save();

      return { status: 'ok' };
    } catch (error) {
      this.logger.error('Error creating therapy booking:', error);
      throw error;
    }
  }

  async get(model: TherapyBookingGetAll) {
    try {
      let { pageNumber = 1, pageSize = 10, search = '', doctorname, name, status, date } = model;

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

      // Name filter (patient name)
      if (name && name.trim() !== '') {
        // Escape special regex characters and create a flexible search pattern
        const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        matchConditions.name = { $regex: escapedName, $options: 'i' };
      }

      // Status filter
      if (status && status.trim() !== '') {
        matchConditions.status = status;
      }

      // Date filter
      if (date && date.trim() !== '') {
        matchConditions.date = date;
      }

      // Search filter (existing) - exclude name and doctor_name if filters are applied
      if (search && search.trim() !== '') {
        const searchFields: any[] = [
          { phone: { $regex: search, $options: 'i' } },
          { doctor_phone: { $regex: search, $options: 'i' } },
          { clinic_name: { $regex: search, $options: 'i' } },
          { service_name: { $regex: search, $options: 'i' } },
        ];

        // Only include name in search if name filter is not provided
        if (!name || name.trim() === '') {
          searchFields.push({ name: { $regex: search, $options: 'i' } } as any);
        }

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

      const [result] = await this.therapyBookingModel.aggregate(pipeline);

      return {
        success: true,
        message: 'Therapy bookings retrieved successfully',
        data: {
          items: result?.data || [],
          total: result?.total?.[0]?.count || 0,
          pageNumber,
          pageSize,
        },
      };
    } catch (error) {
      this.logger.error('Error retrieving therapy bookings:', error);
      throw error;
    }
  }

  /**
   * Get all therapy bookings by user_id or phone
   * @param identifier user_id or phone
   */
  async getByUser(identifier: { user_id?: string; phone?: string }) {
    try {
      if (!identifier.user_id && !identifier.phone) {
        throw new Error('user_id or phone must be provided');
      }
      const query: any = {};
      if (identifier.user_id) query.user_id = identifier.user_id;
      if (identifier.phone) query.phone = identifier.phone;
      const bookings = await this.therapyBookingModel.find(query).exec();
      return {
        success: true,
        message: 'Therapy bookings retrieved successfully',
        data: bookings,
      };
    } catch (error) {
      this.logger.error('Error retrieving therapy bookings by user:', error);
      throw error;
    }
  }

  /**
   * Get a therapy booking by its therapyBookingId
   */
  async getById(therapyBookingId: string) {
    try {
      const booking = await this.therapyBookingModel.findOne({ therapyBookingId }).exec();
      if (!booking) {
        return {
          success: false,
          message: 'Therapy booking not found',
          data: null,
        };
      }
      return {
        success: true,
        message: 'Therapy booking retrieved successfully',
        data: booking,
      };
    } catch (error) {
      this.logger.error('Error retrieving therapy booking by id:', error);
      throw error;
    }
  }

  /**
   * Update the status of a therapy booking
   */
  async updateStatus(therapyBookingId: string, dto: import('./dto').UpdateTherapyBookingStatusDto) {
    const { status, booking_id } = dto;
    if (status === 'Paid' && !booking_id) {
      throw new Error('booking_id is required when status is Paid');
    }
    const update: any = { status };
    if (status === 'Paid') {
      update.booking_id = booking_id;
      update.paidAt = new Date();
    } else if (status === 'Cancelled' || status === 'Pending') {
      update.booking_id = undefined;
      update.paidAt = undefined;
    }
    const result = await this.therapyBookingModel.findOneAndUpdate(
      { therapyBookingId },
      update,
      { new: true }
    );
    if (!result) {
      throw new Error('therapy booking not found');
    }
    return { status: 'ok', updated: result };
  }
}
