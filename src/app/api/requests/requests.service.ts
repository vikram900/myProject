import { BadRequestException, Injectable } from '@nestjs/common';
import { AmbulanceRequestCreateDto, AmbulanceRequestGetAll } from './dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  AmbulanceRequest,
  BookingDetailsSchema,
  BookingDetails,
  DoctyDoctor,
  Login,
  USER,
  FcmToken,
  RoleType,
  roleType
} from 'src/app/schema';
import { v4 as uuid } from 'uuid';
import { pipeline } from 'stream';
import { DoctorResponseDto } from './dto';
import { NotifyService } from 'src/app/services/notifications/notification.service';
import { FirebaseService } from 'src/app/services/firebase/firebase.service';
import { AgoraGroupService } from '../agora-group/agora-group.service';

@Injectable()
export class RequestsService {
  constructor(
    @InjectModel(BookingDetails.name)
    private bookingDetailsSchema: Model<BookingDetails>,
    @InjectModel(AmbulanceRequest.name)
    private readonly AmbulanceRequestModel: Model<AmbulanceRequest>,
    private readonly notifyService: NotifyService,
    private fireBaseService: FirebaseService,
    @InjectModel(Login.name)
    private readonly LoginModel: Model<Login>,
    @InjectModel(USER.name)
    private readonly UserModel: Model<USER>,
    @InjectModel(FcmToken.name) private fcmModel: Model<FcmToken>,
    @InjectModel(DoctyDoctor.name) private doctorModel :Model<DoctyDoctor>,
    private readonly agoraGroupService: AgoraGroupService
  ) {}

  async create(model: AmbulanceRequestCreateDto) {
    // Generate a single UUID for all requests
    const request_id = uuid();

    const promises = model?.payload.map((req) => {
      const {
        name,
        phone,
        doctor_id,
        doctor_phone,
        ambulance_booking_id,
        status,
        request_at,
        reason,
        user_id,
        fcmToken,
      } = req;

      return this.AmbulanceRequestModel.create({
        name,
        phone,
        doctor_id,
        doctor_phone,
        ambulance_booking_id,
        status,
        request_at,
        reason,
        user_id,
        request_id, // Use the same ID for all entries
        fcmToken,
      });
    });

    return await Promise.all(promises);
  }

  async get(model: AmbulanceRequestGetAll) {
    let { pageNumber = 1, pageSize = 10, search = '' } = model;

    pageNumber = Number(pageNumber);
    pageSize = Number(pageSize);

    const pipeline: any[] = [];

    // Add search if provided
    if (search.trim() !== '') {
      pipeline.push({
        $match: {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { phone: { $regex: search, $options: 'i' } },
            { reason: { $regex: search, $options: 'i' } },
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

    const [result] = await this.AmbulanceRequestModel.aggregate(pipeline);

    return {
      items: result?.data || [],
      total: result?.total?.[0]?.count || 0,
      pageNumber,
      pageSize,
    };
  }

  async updateDoctorResponse(doctorResponse: DoctorResponseDto) {
    
      const {
        ambulance_booking_id,
        status,
        doctor_id,
      } = doctorResponse;

      const isAccept = await this.AmbulanceRequestModel.findOne({
        ambulance_booking_id,
        status:{$eq:1}
      })
      
     if(isAccept){
       throw new BadRequestException('Consultation Booking already accepted By doctor')
     };

      const request = await this.AmbulanceRequestModel.findOne({
        ambulance_booking_id,
        doctor_id,
      });
    
      let bookingId = request.ambulance_booking_id;
      let customerData = await this.bookingDetailsSchema.findOne({
        id: bookingId,
      });
      let doctorInfo = await this.notifyService.getDoctorProfile(doctor_id);

      let [err, doctorTokenResponse] =
          await this.notifyService.getDoctorFcmToken([doctor_id]);
        if (err || !doctorTokenResponse?.fcmTokens?.length) {
          console.error('Failed to fetch FCM token for doctor ');
          return;
        }

        const tokenInfo = doctorTokenResponse.fcmTokens[0]; // Assuming only one doctor/token
        let doctorToken = tokenInfo?.fcmToken
      //   doctor add
        const userId = uuid();

      //  Check if doctor already exists by ID or phone
        const existingDoctor = await this.doctorModel.findOne({
          $or: [
            { id: doctor_id }
          ]
        });
  
        let doctor;
        if (existingDoctor) {
          // Update existing patient with new FCM token and phone number
          doctor = await this.doctorModel.findOneAndUpdate(
            { 
              $or: [
                { id: doctor_id }
              ]
            },
            {
              name: doctorInfo[1].profile.fullName,
              email: doctorInfo[1].profile.email,
              fcmToken: doctorToken,
              phone: doctorInfo[1].profile.phone_number,
              gender:doctorInfo[1].profile.gender,
              dob :doctorInfo[1].profile.dob,
              userId: existingDoctor.userId, // Keep existing userId
              id: existingDoctor.id // Keep existing id
            },
            { new: true }
          );
  
          // Also update FCM token in FCM collection
          if (tokenInfo) {
            await this.fcmModel.findOneAndUpdate(
              { userId: existingDoctor.userId },
              { fcmToken: doctorToken },
              { upsert: true, new: true }
            );
          }
        } else {
          // Create new patient
          const doctorPayload = {
            userId,
            name: doctorInfo[1].profile.fullName,
            email: doctorInfo[1].profile.email,
            gender:doctorInfo[1].profile.gender,
            dob :doctorInfo[1].profile.dob,
            phone: doctorInfo[1].profile.phone_number,
            id: doctorInfo[1].profile.id,
            fcmToken: doctorToken,
          };
          doctor = await this.doctorModel.create(doctorPayload);
  
          // Create user record for new patient
          await this.UserModel.create({
            userId,
            email: doctorInfo[1].profile.email,
            phoneNumber: doctorInfo[1].profile.phone_number,
            role: roleType.DOCTOR,
            isDeleted: false,
            createdOn: new Date(),
            modifiedOn: new Date(),
          });
  
          // Create login record for new patient
          await this.LoginModel.create({
            loginId: uuid(),
            userId,
            createdOn: new Date(),
            modifiedOn: new Date(),
          });
  
          // Create FCM token record for new patient
          if (tokenInfo) {
            await this.fcmModel.create({
              userId,
              fcmToken: doctorToken
            });
          }
        }
  
      let drName = request.name
     
      let patientId = customerData?.customer[0]?.id;
      let [error, patientTokenResponse] =
      await this.notifyService.getDoctorFcmToken([patientId]);
    if (error || !patientTokenResponse?.fcmTokens?.length) {
      console.error('Failed to fetch FCM token for doctor ');
      return;

    }
    const token = patientTokenResponse.fcmTokens[0]; // Assuming only one doctor/token
        let patientToken = token?.fcmToken
      if (status === 'accepted') {
        await this.fireBaseService.sendMessage({
          token: patientToken,
          data: {
            title: 'Consultation Accepted',
            body: `${drName} Accepted Your Consultation Request Accepted `,
            booking_id: `${bookingId}`,
            collapseKey: 'Consultation Request Accepted',
            sound: 'Message.mp3'
          },
        });

        // Add doctor to Agora group when they accept the request
        try {
          const doctorId = doctor_id
          const groupId = customerData?.call_room; 
          
          if (doctorId && groupId) {
            // Ensure doctor user exists and add them to the group
            const result = await this.agoraGroupService.ensureUserAndAddToGroup(doctorId, groupId);
            
            if (!result.success) {
              console.error(`Agora integration failed for doctor ${doctorId}:`, result.message);
            }
          } else {
            console.error('Doctor ID or Group ID is missing for Agora integration');
          }
        } catch (agoraError) {
          console.error('Agora integration failed for doctor acceptance:', agoraError);
        }
      }

      if (!request) {
        throw new Error(`Request with ID ${ambulance_booking_id} not found`);
      }

      // Update the request with doctor's response
      const updatedRequest = await this.AmbulanceRequestModel.findOneAndUpdate(
        { ambulance_booking_id,doctor_id },
        {
          $set: {
            status: status === 'accepted' ? 1 : 2,
            doctor_id,
            updatedAt: new Date(),
          },
        },
        { new: true },
      );

      return {
        success: true,
        message: 'Doctor response updated successfully',
        data: updatedRequest,
      };
  }
}

