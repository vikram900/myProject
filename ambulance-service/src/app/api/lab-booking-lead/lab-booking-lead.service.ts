import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { model, Model } from 'mongoose';
import { TestBooking, TestBookingDocument,USER ,Laboratory,LaboratoryDocument,LabToken,LabTokenDocument} from 'src/app/schema';
import { CreateTestBookingDto,TestBookingGetAll, UpdateTestBookingStatusDto } from './dto';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
import {v4 as uuid} from 'uuid'
import { NEW_LAB_LEAD } from 'src/app/constants';
import { TwilioService } from 'src/app/services/twilio/twilio.service';
@Injectable()
export class LabBookingLeadService {
  private readonly logger = new Logger(LabBookingLeadService.name);

  constructor( 
    @InjectModel(TestBooking.name)
    private readonly testBookingModel: Model<TestBookingDocument>,
    @InjectModel(LabToken.name)
    private readonly labTokenModel: Model<LabTokenDocument>,
    @InjectModel(USER.name)
    private readonly userModel: Model<USER>,
    @InjectModel(Laboratory.name)
    private readonly laboratoryModel : Model<Laboratory>,
    private readonly msg91Service: Msg91Service,
    private readonly _msg91Service: Msg91Service,
    private readonly twilioService: TwilioService
  ) {}

  async generateToken(labId: string, branchId: string): Promise<number> {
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
    const existingDoc = await this.labTokenModel.findOne({
      lab_id: labId,
      branch_id: branchId,
      date: todayStr
    });
  
    if (!existingDoc) {
      // Create new document with last_token: 100, then increment to 101
      const newDoc = await this.labTokenModel.create({
        lab_id: labId,
        branch_id: branchId,
        date: todayStr,
        last_token: 100
      });
      // Increment to get 101
      newDoc.last_token = 101;
      await newDoc.save();
      return 101;
    }
  
    // Document exists, just increment
    const counter = await this.labTokenModel.findOneAndUpdate(
      { lab_id: labId, branch_id: branchId, date: todayStr },
      { $inc: { last_token: 1 } },
      { new: true }
    );
  
    return counter.last_token;
  }

  async create(createTestBookingDto: CreateTestBookingDto) {
    try {
      // const {lab_id: labId, branch_id: branchId} = createTestBookingDto;
      // const createdBooking = new this.testBookingModel({labBookingId:uuid(),...createTestBookingDto});
      const userId= uuid();
      const isExist = await this.userModel.findOne({phoneNumber:createTestBookingDto.phone});
      if(!isExist){
        (await this.userModel.create({
            userId:userId,
            phoneNumber:createTestBookingDto.phone,
            isDeleted:false,
            role:"patient"
        })).save()
      }
      let token: number | undefined;

      if (createTestBookingDto.generate_token === true) {
        token = await this.generateToken(
          createTestBookingDto.lab_id,
          createTestBookingDto.branch_id
        );
      }
     
        const createdBooking = new this.testBookingModel({
          labBookingId: uuid(),
          token,
          ...createTestBookingDto,
        });
    
      // Normalize mobile number
const cleanedNumber = createTestBookingDto?.center_manager?.replace(/\s+/g, '');
const mobileNumber = cleanedNumber?.startsWith('+91')
    ? cleanedNumber
    : `+91${cleanedNumber}`;

      

      const [err] = await this._msg91Service.sendSmsMessage({
        trigger: NEW_LAB_LEAD,
        language: "en",
        mobile: mobileNumber
      });

      await this.twilioService.sendSms(mobileNumber,'Thank you for Choosing Docty for your Health. We have received your request. We\'ll confirm your appointment shortly.').catch(err => {
        this.logger.error('Failed to send SMS to center manager', err);
      });
      
      if (err) {
        await this.twilioService.sendSms(mobileNumber, 'Hi, You have a new labs booking. Login to check the details. DOCTY');
    }

    
      await createdBooking.save();
      return {status:"ok"};
    } catch (error) {
      this.logger.error('Failed to create test booking', error);
      throw error;
    }
  }

  async get(model: TestBookingGetAll) {
    let { pageNumber = 1, pageSize = 10, search = '', name, date, status, booking_id } = model;

    pageNumber = Number(pageNumber);
    pageSize = Number(pageSize);

    const pipeline: any[] = [];

    // Build match conditions
    const matchConditions: any = {};

    // Name filter
    if (name && name.trim() !== '') {
      // Escape special regex characters and create a flexible search pattern
      const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      matchConditions.name = { $regex: escapedName, $options: 'i' };
    }

    // Date filter
    if (date && date.trim() !== '') {
      matchConditions.date = date;
    }

    // Status filter
    if (status && status.trim() !== '') {
      matchConditions.status = status;
    }

    // Booking ID filter
    if (booking_id && booking_id.trim() !== '') {
      matchConditions.booking_id = booking_id;
    }

    // Search filter (existing) - exclude name if name filter is applied
    if (search && search.trim() !== '') {
      const searchFields: any[] = [
        { phone: { $regex: search, $options: 'i' } },
        { gender: { $regex: search, $options: 'i' } },
      ];

      // Only include name in search if name filter is not provided
      if (!name || name.trim() === '') {
        searchFields.push({ name: { $regex: search, $options: 'i' } } as any);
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

    const [result] = await this.testBookingModel.aggregate(pipeline);

    return {
      items: result?.data || [],
      total: result?.total?.[0]?.count || 0,
      pageNumber,
      pageSize,
    };
  }

  async updateStatus(labBookingId: string, dto: UpdateTestBookingStatusDto) {
    const { status, booking_id } = dto;
    if (status === 'Paid' && !booking_id) {
      throw new BadRequestException('booking_id is required when status is Paid');
    }
    const update: any = { status };
    if (status === 'Paid') {
      update.booking_id = booking_id;
      update.paidAt = new Date();
    } else if (status === 'Cancelled') {
      update.booking_id = undefined;
      update.paidAt = undefined;
    }
    const result = await this.testBookingModel.findOneAndUpdate(
      { labBookingId },
      update,
      { new: true }
    );
    if (!result) {
      throw new Error('Booking not found');
    }
    return { status: 'ok', updated: result };
  }

  async getById(labBookingId: string) {
    try {
      const booking = await this.testBookingModel.findOne({ labBookingId }).exec();
      if (!booking) {
        return {
          success: false,
          message: 'lab booking not found',
          data: null,
        };
      }
      return {
        success: true,
        message: 'lab booking retrieved successfully',
        data: booking,
      };
    } catch (error) {
      this.logger.error('Error retrieving lab booking by id:', error);
      throw error;
    }
  }
}

