import { Injectable, BadRequestException, OnModuleInit } from '@nestjs/common';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { BookingDetails, BookingStatus, FcmToken, roleType, LiveLocation } from 'src/app/schema';
import { BookingStatusDto, CreateBookingDto, DoctorRequestDto, VideoCallDto, VideoCallNotifyDto } from './dto';
import { v4 as uuid } from 'uuid';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
import { Types } from 'mongoose'
import { HttpService } from '@nestjs/axios'; // Add this import
import {
  AMBULANCE_BOOKING_OTP,
  AMBULANCE_BOOKING_CONFIRMED,
  AMBULANCE_DRIVER_ASSIGNED,
  AMBULANCE_MESSAGE_PLACEHOLDERS,
} from '../../constants';
import { generateOtp, generatePdfFromHtml, calculateDistance, extractCoordinates } from '@app/common';
import { PipelineStage } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, Observable } from 'rxjs';
import { ChatTokenBuilder } from 'agora-token';
import { FileUploadService } from '@app/common';
import { FirebaseService } from 'src/app/services/firebase/firebase.service';
import { NotifyService } from 'src/app/services/notifications/notification.service';
import { NotificationSoundService, NotificationSoundWithUrl } from '../notification-sound/notification-sound.service';
import { RequestsService } from '../requests/requests.service';
import { AmbulanceRequestSchema, AmbulanceRequest, DoctyPatient, USER, Login, UserData, Operator, Driver, Ambulance, DoctyDoctor } from 'src/app/schema';

import { AmbulancePriceService } from '../ambulance-price/ambulance-price.service';
import { AgoraGroupService } from '../agora-group/agora-group.service';
import { TwilioService } from 'src/app/services/twilio/twilio.service';
const generateId = () => new Types.ObjectId().toString()
@Injectable()
export class BookingService implements OnModuleInit {
  agoraChatOrganisationUrl: string;
  agoraBaseURL: string;
  appId: string;
  appCertificate: string;
  async onModuleInit() {

  }
  constructor(
    @InjectModel(BookingDetails.name)
    private bookingDetailsSchema: Model<BookingDetails>,
    private readonly msg91Service: Msg91Service,
    private configService: ConfigService,
    private httpService: HttpService,
    private fireBaseService: FirebaseService,
    private readonly notifyService: NotifyService,
    private readonly notificationSoundService: NotificationSoundService,
    @InjectModel(FcmToken.name) private fcmModel: Model<FcmToken>,
    @InjectModel(AmbulanceRequest.name)
    private requestModel: Model<AmbulanceRequest>,
    @InjectModel(DoctyPatient.name)
    private patientModel: Model<DoctyPatient>,
    @InjectModel(Login.name)
    private readonly LoginModel: Model<Login>,
    @InjectModel(UserData.name)
    private readonly UserDataModel: Model<UserData>,
    @InjectModel(USER.name)
    private readonly UserModel: Model<USER>,
    @InjectModel(Operator.name)
    private readonly OperatorModel: Model<Operator>,
    @InjectModel(Driver.name)
    private readonly DriverModel: Model<Driver>,
    @InjectModel(Ambulance.name)
    private readonly AmbulanceModel: Model<Ambulance>,
    @InjectModel(LiveLocation.name)
    private readonly liveLocationModel: Model<LiveLocation>,
    private readonly ambulancePriceService: AmbulancePriceService,
    private readonly agoraGroupService: AgoraGroupService,
    @InjectModel(DoctyDoctor.name)
    private readonly DoctyDoctorModel: Model<DoctyDoctor>,
    private readonly twilioService: TwilioService,
    private readonly fileUploadService: FileUploadService

  ) {
    this.agoraChatOrganisationUrl = this.configService.get<string>(
      'AGORA_CHAT_ORGANISATION',
    );
    this.agoraBaseURL = this.configService.get<string>('AGORA_BASE_URL');
    this.appId = this.configService.get<string>('AGORA_APP_ID');
    this.appCertificate = this.configService.get<string>(
      'AGORA_APP_CERTIFICATE',
    );
  }

  async addBooking(model: CreateBookingDto) {
    try {
      const dataset = Object.assign(model, {
        id: generateId(),
        createdAt: new Date(),
      });
      const ratePerKm = parseFloat(dataset.price) || 0;
      const totalDistance = parseFloat(dataset.totalDistance) || 0;
      const minBilled = parseFloat(dataset.minbilled) || 0;
      const calculatedPrice = totalDistance * ratePerKm;

      // Format total distance with km suffix
      const formattedDistance = `${totalDistance} km`;

      const finalPrice = Math.round(calculatedPrice < minBilled ? minBilled : calculatedPrice);

      // const priceDetails = await this.ambulancePriceService.getCurrentShiftPrice(dataset.vehicleId);
      const { totalDistance: _, ...datasetWithoutDistance } = dataset;
      const data = await this.bookingDetailsSchema.create({
        ...datasetWithoutDistance,
        totalPrice: finalPrice,
        totalDistance: formattedDistance
      });
      const userId = generateId();

      // Create Agora group for the booking
      try {
        const customerId = data.customer[0].id.toString();

        // Ensure customer user exists in Agora
        const userResult = await this.agoraGroupService.ensureUserExists(customerId);
        if (!userResult.success) {
          throw new Error(`Failed to ensure customer user in Agora: ${userResult.message}`);
        }

        // Create Agora group for this booking
        const groupDto = {
          group_name: data.id,
          group_description: `Emergency booking group for customer ${customerId}`,
          created_by: customerId,
          members: [customerId]
        };

        const groupResult = await this.agoraGroupService.createGroup(groupDto);

        if (groupResult.success) {
          // Save the call_room (group ID) in the booking record
          await this.bookingDetailsSchema.findOneAndUpdate(
            { id: data.id },
            {
              $set: {
                call_room: groupResult.data.group_id,
                updatedAt: new Date()
              }
            }
          );
        } else {
          throw new Error(`Failed to create Agora group: ${groupResult.message}`);
        }
      } catch (agoraError) {
      }

// let patientId = data.customer[0].id
      // Do not return early: booking is already saved — client must receive `data`.
      let tokenInfo: any = null;
      const [err, doctorTokenResponse] =
        await this.notifyService.getDoctorFcmToken(['25946']);
      if (err || !doctorTokenResponse?.fcmTokens?.length) {
        console.error('Failed to fetch FCM token for doctor 25946', err);
      } else {
        tokenInfo = doctorTokenResponse.fcmTokens[0];
        console.log(tokenInfo, 'tokenInfo');
      }
      // Check if patient already exists by ID or phone
      const existingPatient = await this.patientModel.findOne({
        $or: [
          { id: data.customer[0].id },
          { phone: data.customer[0].phone_number }
        ]
      });
      let patient;
      if (existingPatient) {
        patient = await this.patientModel.findOneAndUpdate(
          {
            $or: [
              { id: data.customer[0].id },
              { phone: data.customer[0].phone_number }
            ]
          },
          {
            name: data.customer[0].fullName,
            email: data.customer[0].email,
            fcmToken: data.customer[0].fcmToken,
            phone: data.customer[0].phone_number,
            userId: existingPatient.userId,
            id: existingPatient.id
          },
          { new: true }
        );

        // update FCM token in FCM collection
        if (data.customer[0].fcmToken) {
          await this.fcmModel.findOneAndUpdate(
            { userId: existingPatient.userId },
            { fcmToken: data.customer[0].fcmToken },
            { upsert: true, new: true }
          );
        }
      } else {
        const patientPayload = {
          userId,
          name: data.customer[0].fullName,
          email: data.customer[0].email,
          phone: data.customer[0].phone_number,
          id: data.customer[0].id,
          fcmToken: data.customer[0].fcmToken,
        };
        patient = await this.patientModel.create(patientPayload);

        // Create user record for new patient
        await this.UserModel.create({
          userId,
          email: data.customer[0].email,
          phoneNumber: data.customer[0].phone_number,
          role: roleType.PATIENT,
          isDeleted: false,
          createdOn: new Date(),
          modifiedOn: new Date(),
        });

        // Create login record for new patient
        await this.LoginModel.create({
          loginId: generateId(),
          userId,
          createdOn: new Date(),
          modifiedOn: new Date(),
        });

        // Create FCM token record for new patient
        if (data.customer[0].fcmToken) {
          await this.fcmModel.create({
            userId,
            fcmToken: data.customer[0].fcmToken
          });
        }
      }

      // Send notification to operator
      const operatordetails = await this.OperatorModel.findOne({
        operatorId: data.operatorId,
      });
      const bookingId = data.id;
      const opId = operatordetails?.userId;
      const deviceData = opId
        ? await this.fcmModel.findOne({ userId: opId })
        : null;
      const token = deviceData?.fcmToken;

      if (token) {
        await this.fireBaseService.sendMessage({
          token: token,
          data: {
            title: 'Booking Request',
            body: `You have a new booking Request `,
            booking_id: `${bookingId}`,
            role: 'operator',
            sound: 'Message.mp3'
          },
        });
      }

      // Return latest doc (e.g. call_room after Agora group create)
      const latest = await this.bookingDetailsSchema.findOne({ id: data.id }).lean();
      return latest || data.toObject?.() || data;
    } catch (error) {
      throw new Error(`Error on booking: ${error.message}`);
    }
  }

  async bookingDetailsById(id: string) {
    try {
      const pipeline: any[] = [
        { $match: { id: id } }
      ];

      // Lookup for operator details
      pipeline.push({
        $lookup: {
          from: 'operators',
          let: { opId: '$operatorId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$operatorId', '$$opId'],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                phoneNumber: 1,
                profilePic: 1,
                _id: 0
              }
            },
          ],
          as: 'operatorDetails',
        },
      });

      // Lookup for driver details
      pipeline.push({
        $lookup: {
          from: 'drivers',
          let: { drId: '$driverId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$driverId', '$$drId'],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                phoneNumber: 1,
                profilePic: 1,
                _id: 0
              }
            },
          ],
          as: 'driverDetails',
        },
      });

      // Lookup for ambulance details using vehicleId
      pipeline.push({
        $lookup: {
          from: 'ambulances',
          let: { ambId: '$vehicleId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$ambulanceId', '$$ambId'],
                },
              },
            },
            {
              $project: {
                registrationNumber: 1,
                type: 1,
                status: 1,
                _id: 0
              }
            },
          ],
          as: 'ambulanceDetails',
        },
      });

      pipeline.push({
        $lookup: {
          from: 'ambulanceprices',
          let: { ambId: '$vehicleId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$$ambId', '$ambulanceId'] },
                    { $eq: ['$isDeleted', false] }
                  ]
                }
              }
            }
          ],
          as: 'ambulancePriceDetails',
        },
      });

      pipeline.push({
        $unwind: {
          path: "$ambulancePriceDetails",
          preserveNullAndEmptyArrays: true
        }
      });



      const result = await this.bookingDetailsSchema.aggregate(pipeline);

      if (!result || result.length === 0) {
        throw new BadRequestException(`Booking with id ${id} not found`);
      }

      const booking = result[0];
      const driverInfo = Array.isArray(booking.driverDetails) ? booking.driverDetails[0] : null;

      if (driverInfo?.profilePic) {
        try {
          const preassignedUrl = await this.fileUploadService.generatePublicUrl(driverInfo.profilePic);
          booking.driverDetails[0] = {
            ...driverInfo,
            preassignedUrl,
            preassignredUrl: preassignedUrl,
          };
        } catch (urlError) {
          // Do not fail booking details if URL generation fails.
          booking.driverDetails[0] = {
            ...driverInfo,
            preassignedUrl: null,
            preassignredUrl: null,
          };
        }
      }

      return booking;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new Error(`Error fetching booking details: ${error.message}`);
    }
  }

  async updateBookingDetails(id: string, updateData: CreateBookingDto) {
    try {
      const existingBooking = await this.bookingDetailsSchema.findOne({ id });
      let patientId = existingBooking?.customer[0]?.id;

      let [err, doctorTokenResponse] =
          await this.notifyService.getDoctorFcmToken([patientId]);
        if (err || !doctorTokenResponse?.fcmTokens?.length) {
          console.error('Failed to fetch FCM token for doctor ');
          return;
        }
        const patientToken = doctorTokenResponse.fcmTokens[0];
       
      let driverId = existingBooking?.driverId;
      let driverDetails = await this.DriverModel.findOne({ driverId: driverId });
      let userId = driverDetails?.userId;

      let data = await this.fcmModel.findOne({ userId: userId });
      let driverToken = data?.fcmToken;
      let bookingId = existingBooking.id;
      if (!existingBooking) {
        throw new BadRequestException(`Booking with id ${id} not found`);
      }
      const updatedDataset = Object.assign(updateData, {
        updatedAt: new Date(),
      });



      const updatedBooking = await this.bookingDetailsSchema.findOneAndUpdate(
        { id },
        updatedDataset,
        { new: true },
      );

      // Send trigger if status is accepted
      if (updateData.status === 'accepted') {
        await this.fireBaseService.sendMessage({
          token: patientToken.fcmToken,
          data: {
            title: 'Booking Accepted',
            body: `Your booking Request Accepted `,
            booking_id: `${bookingId}`,
            collapseKey: 'Booking Accepted',
            sound: 'Message.mp3'
          },
        });

        await this.fireBaseService.sendMessage({
          token: driverToken,
          data: {
            title: 'Near Pickup Request',
            body: `Your Operator have assigned new pickup `,
            booking_id: `${bookingId}`,
            role: 'driver',
            sound: 'Message.mp3'
          },
        });
        //      Doctor Logic Start
        // let [dcErr, doctorList] = await this.notifyService.getDoctorList();
        // const doctors = this.getRandom(doctorList.doctors);
        // const payload = doctors.map((item) => {
        //   return {
        //     name: item?.fullName,
        //     phone: '',
        //     doctor_id: item?.id,
        //     doctor_phone: '',
        //     ambulance_booking_id: bookingId,
        //     request_at: new Date().toISOString(),
        //     reason: existingBooking?.emergency_level,
        //     user_id: item?.id,
        //     fcmToken: '',
        //     status: 0,
        //   };
        // });

        // let [err, doctorTokenResponse] =
        //   await this.notifyService.getDoctorFcmToken(
        //     doctors.map((doc) => doc.id),
        //   );

        // console.log(doctorList.id === 469)

        // let [err, doctorTokenResponse] = await this.notifyService.getDoctorFcmToken([])

        // const msgPayload = await doctorTokenResponse.fcmTokens.map((tokens) => {
        //   return {
        //     token: tokens.fcmToken,
        //     data: {
        //       title: 'Consultation Request',
        //       body: `You have new Ambulance consultation request `,
        //       booking_id: `${bookingId}`,
        //       doctor_id:tokens.user_id
        //     },
        //   };
        // });
        // await this.fireBaseService.sendMessages(msgPayload);
        // console.log(doctorTokenResponse, 'tpken response');
        // const requestID = uuid();
        // const requests = payload.map((p) => {
        //   const fcmToken =
        //     doctorTokenResponse?.fcmTokens?.find(
        //       (f) => f.user_id == p.doctor_id,
        //     )?.fcmToken ?? '';
        //   return {
        //     ...p,
        //     request_id: requestID,
        //     fcmToken,
        //   };
        // });

        // await Promise.allSettled([
        //   requests.map((r) => this.notifyService.CreateRequest(r)),
        // ]);
        // await this.requestModel.insertMany(requests);

        // Step 1: Get doctor list
        let [dcErr, doctorList] = await this.notifyService.getDoctorList();
        // console.log(doctorList, "doctorList");
        if (dcErr || !doctorList?.doctors) {
          console.error('Error fetching doctor list');
          return;
        }

        // Step 2: Find doctor with ID 469
        const targetDoctor = doctorList.doctors.find((doc) => doc.id === 60630);
        if (!targetDoctor) {
          console.error('Doctor with ID 60630 not found');
          return;
        }
        // Step 3: Get FCM token for doctor 60630
        let [err, doctorTokenResponse] =
          await this.notifyService.getDoctorFcmToken(['60630']);
          console.log(doctorTokenResponse, "doctorTokenResponse");
        if (err || !doctorTokenResponse?.fcmTokens?.length) {
          console.error('Failed to fetch FCM token for doctor 60630');
          return;
        }
       

        const tokenInfo = doctorTokenResponse.fcmTokens[0];
        console.log(tokenInfo, "tokenInfo");
        // Assuming only one doctor/token

        // Step 4: Create request payload
        const requestID = uuid();
        const requestPayload = {
          name: targetDoctor.fullName,
          phone: '',
          doctor_id: targetDoctor.id,
          doctor_phone: '',
          ambulance_booking_id: bookingId,
          request_at: new Date().toISOString(),
          reason: existingBooking?.emergency_level,
          user_id: targetDoctor.id,
          fcmToken: tokenInfo.fcmToken,
          status: 0,
          request_id: requestID,
        };

        // Step 5: Send push notification
        const msgPayload = [
          {
            token: tokenInfo.fcmToken,
            data: {
              title: 'Consultation Request',
              body: `You have a new Ambulance consultation request`,
              booking_id: `${bookingId}`,
              doctorId: `${targetDoctor.id}`,
              sound: 'Message.mp3'
            },
          },
        ];
        await this.fireBaseService.sendMessages(msgPayload);

        // Step 6: Save request to database
        await this.notifyService.CreateRequest(requestPayload);
        await this.requestModel.insertMany([requestPayload]);

        const ambulanceId = updatedBooking.vehicleId
        const ambulanceDetails = await this.AmbulanceModel.findOne({ ambulanceId: ambulanceId });
        const driverId = updatedBooking.driverId
        const driverInfo = await this.DriverModel.findOne({ driverId: driverId });

        const data = await this.msg91Service.sendSmsMessage({
          trigger: AMBULANCE_DRIVER_ASSIGNED,
          mobile: '+' + updatedBooking.contactDetails?.phone,
          language: 'en',
          placeholders: {
            driver_name:
              `${driverInfo.firstName || ''} ${driverInfo.lastName || ''}`.trim() ||
              'Driver',
            phone_number: driverInfo.phoneNumber || 'Not available',
            ambulance_number:
              ambulanceDetails.registrationNumber || 'Not available',
            time: new Date().toLocaleTimeString(),
          },
        });

        // Update live location status to 'booked' when booking is accepted
        if (ambulanceId) {
          await this.liveLocationModel.findOneAndUpdate(
            { ambulanceId: ambulanceId, isDeleted: false },
            {
              $set: {
                status: 'booked',
                modifiedOn: new Date()
              }
            },
            { new: true }
          );
        }
      }

      if (updateData.status === 'rejected') {
        await this.fireBaseService.sendMessage({
          token: patientToken.fcmToken,
          data: {
            title: 'Booking Rejected',
            body: `Your booking Request Rejected `,
            booking_id: `${bookingId}`,
            collapseKey: 'Booking Rejected',
            sound: 'Message.mp3'
          },
        });
      }

      return updatedBooking;
    } catch (error) {
      throw new Error(`Error updating booking: ${error.message}`);
    }
  }

  async getBookingList(
    filters: Record<string, any> = {},
    sort: Record<string, any> = {},
    skip: number = 0,
    limit: number | null = 100,
    search?: string,
  ) {
    try {
      const pipeline: any[] = [];
      const normalizedSearch = (search || '').trim().toLowerCase();

      pipeline.push({ $match: { ...filters } });
      pipeline.push({ $sort: sort });

      // For global response search, apply pagination after search filtering.
      if (!normalizedSearch) {
        pipeline.push({ $skip: skip });
        if (limit !== null) {
          pipeline.push({ $limit: limit });
        }
      }

      // Lookup for operator details
      pipeline.push({
        $lookup: {
          from: 'operators',
          let: { opId: '$operatorId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$operatorId', '$$opId'],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                phoneNumber: 1,
                profilePic: 1,
                _id: 0
              }
            },
          ],
          as: 'operatorDetails',
        },
      });

      // Lookup for driver details
      pipeline.push({
        $lookup: {
          from: 'drivers',
          let: { drId: '$driverId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$driverId', '$$drId'],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                phoneNumber: 1,
                profilePic: 1,
                _id: 0
              }
            },
          ],
          as: 'driverDetails',
        },
      });

      // Lookup for ambulance details using vehicleId
      pipeline.push({
        $lookup: {
          from: 'ambulances',
          let: { ambId: '$vehicleId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$ambulanceId', '$$ambId'],
                },
              },
            },
            {
              $project: {
                registrationNumber: 1,
                type: 1,
                status: 1,
                _id: 0
              }
            },
          ],
          as: 'ambulanceDetails',
        },
      });

      pipeline.push({
        $lookup: {
          from: 'ambulanceprices',
          let: { ambId: '$vehicleId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$$ambId', '$ambulanceId'] },
                    { $eq: ['$isDeleted', false] }
                  ]
                }
              }
            }
          ],
          as: 'ambulancePriceDetails',
        },
      });

      pipeline.push({
        $unwind: {
          path: "$ambulancePriceDetails",
          preserveNullAndEmptyArrays: true
        }
      });

      const data = await this.bookingDetailsSchema.aggregate(pipeline);
      if (!normalizedSearch) {
        const count = await this.bookingDetailsSchema.countDocuments(filters);
        return {
          count,
          data,
        };
      }

      const searchedData = data.filter((item) =>
        JSON.stringify(item).toLowerCase().includes(normalizedSearch),
      );

      const count = searchedData.length;
      if (limit === null) {
        return {
          count,
          data: searchedData.slice(skip),
        };
      }
      return {
        count,
        data: searchedData.slice(skip, skip + limit),
      };
    } catch (error) {
      throw new Error(`Error fetching booking list: ${error.message}`);
    }
  }

  async searchBookings(
    operatorId: string,
    search: string,
    status?: string,
    skip: number = 0,
    limit: number | null = 100,
  ) {
    const filters: Record<string, any> = { operatorId };
    if (status) {
      filters.status = status;
    }

    return this.getBookingList(filters, { createdAt: -1 }, skip, limit, search);
  }

  async updateBookingWithDoctorDetails(doctorRequest: DoctorRequestDto) {
    try {
      // Existing doctor assignment logic...
      const existingBooking = await this.bookingDetailsSchema.findOne({
        id: doctorRequest.ambulance_booking_id,
        'doctorDetails.doctor_id': { $exists: true },
      });

      if (existingBooking) {
        if (
          existingBooking.doctorDetails.doctor_id === doctorRequest.doctor_id
        ) {
          return {
            success: false,
            message: 'You are already assigned to this booking',
            request_id: doctorRequest.request_id,
            status: existingBooking.doctorDetails.status,
            call_room: existingBooking.call_room,
          };
        }
        return {
          success: false,
          message: 'Another doctor is already assigned to this booking',
          request_id: doctorRequest.request_id,
          status: existingBooking.doctorDetails.status,
          call_room: existingBooking.call_room,
        };
      }

      const updatedBooking = await this.bookingDetailsSchema.findOneAndUpdate(
        { id: doctorRequest.ambulance_booking_id },
        {
          $set: {
            doctorDetails: {
              doctor_id: doctorRequest.doctor_id,
              doctor_phone: doctorRequest.doctor_phone,
              request_id: doctorRequest.request_id,
              status: doctorRequest.status,
              assigned_at: new Date(),
            },
            updatedAt: new Date(),
          },
        },
        { new: true },
      );

      if (!updatedBooking) {
        throw new BadRequestException(
          `Booking with id ${doctorRequest.ambulance_booking_id} not found`,
        );
      }

      if (doctorRequest.status === 'accept') {
        try {
          // Step 1: Generate Agora App Token
          // const tokenResponse = await firstValueFrom(
          //   this.httpService.post('http://localhost:3000/chat/generate-apptoken', {
          //     expireTimeInSeconds: 1738229354
          //   })
          // );
          // console.log(tokenResponse);

          const accessToken = await ChatTokenBuilder.buildAppToken(
            this.appId,
            this.appCertificate,
            1738229354,
          );

          // const accessToken = tokenResponse.data.data.token; // Adjust based on your actual response structure

          // Step 2: Create Agora user
          await firstValueFrom(
            this.createUsers(doctorRequest.doctor_id, accessToken),
          );

          // Step 3: Add doctor to chat group
          await firstValueFrom(
            this.addUsersToGroup(
              accessToken,
              [doctorRequest.doctor_id],
              updatedBooking.call_room,
            ),
          );
        } catch (agoraError) {
          console.error('Agora integration failed:', agoraError);
          // Consider adding this to a retry queue
        }
      }

      return {
        success: true,
        message: 'Doctor assignment updated successfully',
        request_id: doctorRequest.request_id,
        status: doctorRequest.status,
        call_room: updatedBooking.call_room,
      };
    } catch (error) {
      throw new Error(
        `Error updating booking with doctor details: ${error.message}`,
      );
    }
  }

  private createUsers(username: string, token: any) {
    return this.httpService.post(
      `${this.agoraBaseURL}/users`,
      { username },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  }

  private addUsersToGroup(
    accessToken: string,
    usernames: string[],
    groupId: string,
  ) {
    return this.httpService.post(
      `${this.agoraBaseURL}/chatgroups/${groupId}/users`,
      { usernames },
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
  }

  async getBookingsByDriverId(
    driverId: string,
    skip: number = 0,
    limit: number = 10,
  ) {
    try {
      const pipeline: any[] = [
        { $match: { driverId: driverId } }
      ];

      // Lookup for operator details
      pipeline.push({
        $lookup: {
          from: 'operators',
          let: { opId: '$operatorId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$operatorId', '$$opId'],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                phoneNumber: 1,
                profilePic: 1,
                _id: 0
              }
            },
          ],
          as: 'operatorDetails',
        },
      });

      // Lookup for driver details
      pipeline.push({
        $lookup: {
          from: 'drivers',
          let: { drId: '$driverId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$driverId', '$$drId'],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                phoneNumber: 1,
                profilePic: 1,
                _id: 0
              }
            },
          ],
          as: 'driverDetails',
        },
      });

      // Lookup for ambulance details using vehicleId
      pipeline.push({
        $lookup: {
          from: 'ambulances',
          let: { ambId: '$vehicleId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$ambulanceId', '$$ambId'],
                },
              },
            },
            {
              $project: {
                registrationNumber: 1,
                type: 1,
                status: 1,
                _id: 0
              }
            },
          ],
          as: 'ambulanceDetails',
        },
      });

      // Lookup for ambulance price details using vehicleId
      pipeline.push({
        $lookup: {
          from: 'ambulanceprices',
          let: { ambId: '$vehicleId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$$ambId', '$ambulanceId'] },
                    { $eq: ['$isDeleted', false] }
                  ]
                }
              }
            }
          ],
          as: 'ambulancePriceDetails',
        },
      });

      pipeline.push({
        $unwind: {
          path: "$ambulancePriceDetails",
          preserveNullAndEmptyArrays: true
        }
      });

      pipeline.push({ $sort: { createdAt: -1 } });
      pipeline.push({ $skip: skip });
      pipeline.push({ $limit: limit });

      // Get total count for pagination
      const countPipeline = [
        { $match: { driverId: driverId } }
      ];
      const totalCount = await this.bookingDetailsSchema.aggregate([
        ...countPipeline,
        { $count: 'total' }
      ]);

      const result = await this.bookingDetailsSchema.aggregate(pipeline);

      return {
        data: result,
        total: totalCount[0]?.total || 0,
        page: Math.floor(skip / limit) + 1,
        limit: limit,
      };
    } catch (error) {
      throw new Error(`Error fetching bookings by driver ID: ${error.message}`);
    }
  }

  async customerBookingList(id: string) {
    const numericId = Number(id);

    if (isNaN(numericId)) {
      throw new BadRequestException(`Invalid customer id: ${id}`);
    }

    try {
      const pipeline: any[] = [
        { $match: { 'customer.id': numericId } }
      ];

      // Lookup for operator details
      pipeline.push({
        $lookup: {
          from: 'operators',
          let: { opId: '$operatorId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$operatorId', '$$opId'],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                phoneNumber: 1,
                profilePic: 1,
                _id: 0
              }
            },
          ],
          as: 'operatorDetails',
        },
      });

      // Lookup for driver details
      pipeline.push({
        $lookup: {
          from: 'drivers',
          let: { drId: '$driverId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$driverId', '$$drId'],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                email: 1,
                phoneNumber: 1,
                profilePic: 1,
                _id: 0
              }
            },
          ],
          as: 'driverDetails',
        },
      });

      // Lookup for ambulance details using vehicleId
      pipeline.push({
        $lookup: {
          from: 'ambulances',
          let: { ambId: '$vehicleId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$ambulanceId', '$$ambId'],
                },
              },
            },
            {
              $project: {
                registrationNumber: 1,
                type: 1,
                status: 1,
                _id: 0
              }
            },
          ],
          as: 'ambulanceDetails',
        },
      });


      pipeline.push({
        $lookup: {
          from: 'ambulanceprices',
          let: { ambId: '$vehicleId' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$$ambId', '$ambulanceId'] },
                    { $eq: ['$isDeleted', false] }
                  ]
                }
              }
            }
          ],
          as: 'ambulancePriceDetails',
        },
      });

      pipeline.push({
        $unwind: {
          path: "$ambulancePriceDetails",
          preserveNullAndEmptyArrays: true
        }
      });

      const bookings = await this.bookingDetailsSchema.aggregate(pipeline);
      const count = bookings.length;

      if (!bookings || bookings.length === 0) {
        throw new BadRequestException(`No bookings found for customer id ${id}`);
      }

      return {
        count,
        bookings,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new Error(`Error fetching customer booking list: ${error.message}`);
    }
  }
  async updateBookingStatus(id: string, updateData: BookingStatusDto) {
    try {
      const existingBooking = await this.bookingDetailsSchema.findOne({ id });
      const customerPhone = existingBooking.customer[0].phone_number;
      const bookingId = existingBooking.id;
      const ambulanceId = existingBooking.vehicleId;

      if (!existingBooking) {
        throw new BadRequestException(`Booking with id ${id} not found`);
      }

      // Update booking status
      const updatedBooking = await this.bookingDetailsSchema.findOneAndUpdate(
        { id },
        { $set: { ...updateData, updatedAt: new Date() } },
        { new: true }
      );

      // If status is 'completed', trigger payment SMS & notifications
      if (updateData.status === 'completed') {
        // 1. Send SMS with payment link
        // await this.msg91Service.sendSmsMessage({
        //   trigger: 'PAYMENT_LINK_SMS', // Template ID in MSG91
        //   mobile: `+${customerPhone}`,
        //   placeholders: {
        //     payment_link: `https://yourdomain.com/pay/${bookingId}`,
        //   },
        //   language: 'en',
        // });

        // 2. Send in-app notification (for QR code payment)
        const patientId = existingBooking.customer[0].id;
        console.log(patientId, "patientId");
        let [err, doctorTokenResponse] =
          await this.notifyService.getDoctorFcmToken([patientId]);
        if (err || !doctorTokenResponse?.fcmTokens?.length) {
          console.error('Failed to fetch FCM token for doctor ');
          return;
        }
        const patientToken = doctorTokenResponse.fcmTokens[0];
        // if (customerToken) {
        //   await this.fireBaseService.sendMessage({
        //     token: customerToken,
        //     data: {
        //       title: 'Payment Pending',
        //       body: 'Scan the QR code or click the link to complete payment',
        //       booking_id: bookingId,
        //       payment_type: 'qr_code', // Used by the app to show QR scanner
        //     },
        //   });
        // }
        if (patientToken) {
          await this.fireBaseService.sendMessage({
            token: patientToken.fcmToken,
            data: {
              title: 'Feedback Request',
              body: 'Please provide feedback for your booking',
              booking_id: bookingId,
              collapseKey: 'Ride Completed',
              sound: 'Message.mp3'
            },
          });
        }

        if (ambulanceId) {
          await this.liveLocationModel.findOneAndUpdate(
            { ambulanceId: ambulanceId, isDeleted: false },
            {
              $set: {
                status: 'active',
                modifiedOn: new Date()
              }
            },
            { new: true }
          );
        }
      }

      if (updateData.status === 'started') {
        try {

          const customerToken = existingBooking.customer[0].fcmToken;
          if (customerToken) {
            await this.fireBaseService.sendMessage({
              token: customerToken,
              data: {
                title: 'Ride Started',
                body: 'Your ride has been started',
                booking_id: bookingId,
                collapseKey: 'Ride Start',
                sound: 'Message.mp3'
              },
            });
          }
          const driverId = existingBooking.driverId;
          const groupId = existingBooking.call_room;

          if (driverId && groupId) {
            // Ensure driver user exists and add them to the group
            const result = await this.agoraGroupService.ensureUserAndAddToGroup(driverId, groupId);

            if (!result.success) {
              console.error(`Agora integration failed for driver ${driverId}:`, result.message);
            }
          } else {
            console.error('Driver ID or Group ID is missing for Agora integration');
          }
        } catch (agoraError) {
          console.error('Agora integration failed for started status:', agoraError);
        }
      }

      return updatedBooking;
    } catch (error) {
      throw new Error(`Error updating booking: ${error.message}`);
    }
  }

  getRandom<T = any>(data: T[], total = 5): T[] {
    if (total >= data.length) {
      return [...data]; // or shuffle and return data if exact count needed
    }

    const selected: T[] = [];
    const usedIndices = new Set<number>();

    while (selected.length < total) {
      const index = Math.floor(Math.random() * data.length);
      if (!usedIndices.has(index)) {
        usedIndices.add(index);
        selected.push(data[index]);
      }
    }

    return selected;
  }
  async getBooking(id: string) {
    console.log(id,"id ie here")
    return await this.bookingDetailsSchema.findOne({ id })
  };

  async getUserData(userId: string) {
    return await this.UserDataModel.findOne({ 'userDetails.id': userId })
  }

  // Helper method to get user name by role and userId
  private async getOrganizerName(userId: string, role: string): Promise<string> {
    try {
      switch (role) {
        case "driver":
          const driver = await this.DriverModel.findOne({ driverId:userId, isDeleted: false });
          return driver ? `${driver.firstName || ''} ${driver.lastName || ''}`.trim() : 'Unknown User';
        
        case "operator":
          const operator = await this.OperatorModel.findOne({ operatorId:userId, isDeleted: false });
          return operator ? `${operator.firstName || ''} ${operator.lastName || ''}`.trim() : 'Unknown User';
        
        case "patient":
          // Use getDoctorProfile for patient data
          const patientData = await this.notifyService.getDoctorProfile(userId);
          const patient = patientData?.[1];
          const patientName = patient?.profile?.first_name || null;
          return patientName || 'Unknown User';
        
        case "doctor":
          // Use getDoctorProfile for doctor data
          const doctorData = await this.notifyService.getDoctorProfile(userId);
          const doctor = doctorData?.[1];
          const doctorName = doctor?.profile?.first_name || null;
          return doctorName || 'Unknown User';
        
        default:
          return 'Unknown User';
      }
    } catch (error) {
      console.error(`Error getting organizer name for userId: ${userId}, role: ${role}`, error);
      return 'Unknown User';
    }
  }
  async videocallNotify(model: VideoCallNotifyDto) {
    const { bookingId, organizerId, organizerRole } = model;
    const booking = await this.bookingDetailsSchema.findOne({ id: bookingId });
    
    // Get organizer's name
    let organizerName = await this.getOrganizerName(organizerId, organizerRole);
    console.log(organizerName, "organizerName");

    const notifiers = [];
    if (organizerRole !== "patient")
      {
     console.log("patient")
      const patientData = await this.notifyService.getDoctorProfile(booking.customer[0].id);
      const patient = patientData?.[1];
      const patientName = patient?.profile?.first_name || booking.customer[0].name;
      const patientMobile = patient?.profile?.phone_number || null;
      
      // Format mobile number
      let mobileNumber = patientMobile;
      if (mobileNumber) {
        mobileNumber = mobileNumber.replace(/\s|-/g, '');
        if (!mobileNumber.startsWith('+91')) {
          if (mobileNumber.startsWith('0')) {
            mobileNumber = mobileNumber.substring(1);
          }
          mobileNumber = `+91${mobileNumber}`;
        }
      }
      
      let id = booking.customer[0].id;
      
      let [err, doctorTokenResponse] =
          await this.notifyService.getDoctorFcmToken([id]);
          console.log(doctorTokenResponse, "doctorTokenResponse");
        if (err || !doctorTokenResponse?.fcmTokens?.length) {
          console.error('Failed to fetch FCM token for patient ');
          return;
        }
        const patientToken = doctorTokenResponse.fcmTokens[0];
        let fcmTokens = patientToken.fcmToken;
      //   console.log(fcmTokens, " patient tokenfcmTokens");
      //   const notificationSounds: NotificationSoundWithUrl[] = await this.notificationSoundService.getByNotificationType('videocall');
      
      // // Use the first notification sound if available, otherwise use default
      // const soundUrl = notificationSounds.length > 0 ? notificationSounds[0].preassignedUrl : 'Message.mp3';

      const uri = this.generateUrl({channel: booking.call_room ,name: patientName});
      
      // Send SMS to patient
      if (mobileNumber) {
        await this.twilioService.sendSms(
          mobileNumber,
          `${organizerName} started a video call. ${uri}`,
        );
      } 
  await this.fireBaseService.sendMessage({
        token: fcmTokens,
        data: {
          title: `Hi ${patientName}, ${organizerName} started video call/chat. Join Now`,
          body: `${organizerName} started a video call. ${uri}`,
          collapseKey: 'Video Call',
          sound: 'https://development-static-assets.docty.life/uploads/videoCall.mp3'
        },
      });
    }
  
    if (organizerRole !== "doctor") {
      console.log("doctor");
      const request = await this.requestModel.findOne({ ambulance_booking_id: bookingId});
      // const doctor = await this.DoctyDoctorModel.findOne({ id: request.doctor_id });
      console.log(request, "request");
      // Get doctor details using notifyService for better data
      const doctorData = await this.notifyService.getDoctorProfile(request.doctor_id);
      console.log(doctorData, "doctorData");
      const doctorProfile = doctorData?.[1];
      const doctorName = doctorProfile?.profile?.first_name || null;
      const doctorMobile = doctorProfile?.profile?.phone_number || null;
      
      // Format mobile number
      let mobileNumber = doctorMobile;
      if (mobileNumber) {
        mobileNumber = mobileNumber.replace(/\s|-/g, '');
        if (!mobileNumber.startsWith('+91')) {
          if (mobileNumber.startsWith('0')) {
            mobileNumber = mobileNumber.substring(1);
          }
          mobileNumber = `+91${mobileNumber}`;
        }
      }
      
      let doctorId = request.doctor_id;
      let [err, doctorTokenResponse] =
          await this.notifyService.getDoctorFcmToken([doctorId]);
        if (err || !doctorTokenResponse?.fcmTokens?.length) {
          console.error('Failed to fetch FCM token for doctor ');
          return;
        }
        const doctorToken = doctorTokenResponse.fcmTokens[0];
      //   const notificationSounds: NotificationSoundWithUrl[] = await this.notificationSoundService.getByNotificationType('videocall');
      
      // // Use the first notification sound if available, otherwise use default
      // const soundUrl = notificationSounds.length > 0 ? notificationSounds[0].preassignedUrl : 'Message.mp3';
      
      const uri = this.generateUrl({ channel: booking.call_room ,name: doctorName});

      // Send SMS to doctor
      if (mobileNumber) {
        await this.twilioService.sendSms(
          mobileNumber,
          `${organizerName} started a video call. ${uri}`,
        );
      }

      await this.fireBaseService.sendMessage({
        token: doctorToken.fcmToken,
        data: {
          title: `Hi ${doctorName}, ${organizerName} started video call/chat. Join Now`,
          body: `${organizerName} started a video call. ${uri}`,
          collapseKey: 'Video Call',
          sound: 'https://development-static-assets.docty.life/uploads/videoCall.mp3'
        },
      });
    }
  
    if (organizerRole !== "operator") {
      console.log("operator");
      const operator = await this.OperatorModel.findOne({ operatorId: booking.operatorId });
      const fcmTokens = await this.getFcmTokens(operator.userId);
      let operatorToken = fcmTokens[0].fcmToken;
      console.log(operatorToken, "operatorToken");
      const uri = this.generateUrl({ channel: booking.call_room, name: operator.firstName });
      // Send SMS to operator if mobile number is available
      if (operator.phoneNumber) {
        let mobileNumber = operator.phoneNumber;
        mobileNumber = mobileNumber.replace(/\s|-/g, '');
        if (!mobileNumber.startsWith('+91')) {
          if (mobileNumber.startsWith('0')) {
            mobileNumber = mobileNumber.substring(1);
          }
          mobileNumber = `+91${mobileNumber}`;
        }
        
        await this.twilioService.sendSms(
          mobileNumber,
          `${organizerName} started a video call. ${uri}`,
        );
      }
      // const notificationSounds: NotificationSoundWithUrl[] = await this.notificationSoundService.getByNotificationType('videocall');
      
      // // Use the first notification sound if available, otherwise use default
      // const soundUrl = notificationSounds.length > 0 ? notificationSounds[0].preassignedUrl : 'Message.mp3';
      await this.fireBaseService.sendMessage({
        token: operatorToken,
        data: {
          title: `Hi ${operator.firstName}, ${organizerName} started video call/chat. Join Now`,
          body: `${organizerName} started a video call. ${uri}`,
          collapseKey: 'Video Call',
          sound: 'https://development-static-assets.docty.life/uploads/videoCall.mp3'
        },
      });
      // notifiers.push(
      //   ...fcmTokens.map((token) =>
      //     this.sendNotification(token.fcmToken, {
      //       title: `Hi ${operator.firstName}, ${organizerName} started video call/chat. Join Now`,
      //       body: `${organizerName} started a video call. ${uri}`,
      //       collapseKey: 'Video Call',
      //      sound: 'https://development-static-assets.docty.life/uploads/videoCall.mp3'
      //     })
      //   )
      // );
    }
  
    if (organizerRole !== "driver") {
      console.log("driver");
      const driver = await this.DriverModel.findOne({ driverId: booking.driverId });
      const fcmTokens = await this.getFcmTokens(driver.userId);
      let driverToken = fcmTokens[0].fcmToken;
      const uri = this.generateUrl({channel: booking.call_room ,name: driver.firstName});
      
      // Send SMS to driver if mobile number is available
      if (driver.phoneNumber) {
        let mobileNumber = driver.phoneNumber;
        mobileNumber = mobileNumber.replace(/\s|-/g, '');
        if (!mobileNumber.startsWith('+91')) {
          if (mobileNumber.startsWith('0')) {
            mobileNumber = mobileNumber.substring(1);
          }
          mobileNumber = `+91${mobileNumber}`;
        }
        
        await this.twilioService.sendSms(
          mobileNumber,
          `${organizerName} started a video call. ${uri}`,
        );
      }
      // const notificationSounds: NotificationSoundWithUrl[] = await this.notificationSoundService.getByNotificationType('videocall');
      
      // // Use the first notification sound if available, otherwise use default
      // const soundUrl = notificationSounds.length > 0 ? notificationSounds[0].preassignedUrl : 'Message.mp3';
      await this.fireBaseService.sendMessage({
        token: driverToken,
        data: {
          title: `Hi ${driver.firstName}, ${organizerName} started video call/chat. Join Now`,
          body: `${organizerName} started a video call. ${uri}`,
          collapseKey: 'Video Call',
          sound: 'https://development-static-assets.docty.life/uploads/videoCall.mp3'
        },
      });
      // notifiers.push(
      //   ...fcmTokens.map((token) =>
      //     this.sendNotification(token.fcmToken, {
      //       title: `Hi ${driver.firstName}, ${organizerName} started video call/chat. Join Now`,
      //       body: `${organizerName} started a video call. ${uri}`,
      //       collapseKey: 'Video Call',
      //       sound: 'https://development-static-assets.docty.life/uploads/videoCall.mp3'
      //     })
      //   )
      // );
    }
  
    const res = await Promise.allSettled(notifiers);
    console.log(res, "res");
    return { status: "ok" };
  }
 
  async getFcmTokens(userId: string) {
    return await this.fcmModel.find({ 'userId': userId })
  };

  async sendNotification(token: string, data: Record<string, any>) {
    return this.fireBaseService.sendMessage({
      token: token,
      data: data,
    });
  }
  generateUrl(params: Record<string, any>) {
    const url = this.configService.get<string>('MEETING_URI')
    const queryParams = new URLSearchParams(params);
    const fullurl = `${url}?${queryParams.toString()}`;
    console.log(fullurl, "fullurl");
    return fullurl.toString();
  }

  async videocallOnetoOne(model: VideoCallDto) {
    const { consulationReqId, organizerId, organizerRole,userId } = model;
    
    // Get organizer's name
    // let organizerName = await this.getOrganizerName(organizerId, organizerRole);
 
    const notifiers = [];
    let meetingLink: string | null = null;
    
    if (organizerRole !== "patient") {
      // console.log("patient");
      let data = await this.notifyService.getDoctorProfile(organizerId);
      let Data2 = await this.notifyService.getDoctorProfile(userId)
     const patient = Data2?.[1]
      const doctor = data?.[1]; 
      let Drname = doctor?.profile?.first_name || null;
      let patientname = patient?.profile?.first_name || null;
      let mobileNumber = patient?.profile?.phone_number || null
      if (mobileNumber) {
        mobileNumber = mobileNumber.replace(/\s|-/g, '');
    
        if (!mobileNumber.startsWith('+91')) {
          if (mobileNumber.startsWith('0')) {
            mobileNumber = mobileNumber.substring(1);
          }
          mobileNumber = `+91${mobileNumber}`;
        }
      }
       let id = model.userId;

      const uri = this.generateUrl({ channel: consulationReqId, name: patientname });
      meetingLink = uri;

      if (mobileNumber) {
        await this.twilioService.sendSms(
          mobileNumber,
          `${Drname} started a video call. ${uri}`,
        );
      }

      let [err, doctorTokenResponse] = await this.notifyService.getDoctorFcmToken([id]);
      if (err || !doctorTokenResponse?.fcmTokens?.length) {
        console.error('Failed to fetch FCM token for patient ');
      } else {
        const patientToken = doctorTokenResponse.fcmTokens[0];
        const fcmTokens = patientToken.fcmToken;
        await this.fireBaseService.sendMessage({
          token: fcmTokens,
          data: {
            title: `Hi ${patientname}, ${Drname} started video call/chat. Join Now`,
            body: `${Drname} started a video call. ${uri}`,
            collapseKey: 'Video Call',
            sound: `https://development-static-assets.docty.life/uploads/videoCall.mp3`
          },
        });
      }
    }

    
  
    if (organizerRole !== "doctor") {
      let DoctorId = model.userId;
      let patientId = model.organizerId;
      let patientData = await this.notifyService.getDoctorProfile(patientId);
      let DoctorData = await this.notifyService.getDoctorProfile(DoctorId);
    
      const doctor = DoctorData?.[1];
      const patient = patientData?.[1];
    
      let Drname = doctor?.profile?.first_name || null;
      let mobileNumber = doctor?.profile?.phone_number || null; // fix 'profike' typo → 'profile'
      let patientname = patient?.profile?.first_name || null;
    
    
      if (mobileNumber) {
        mobileNumber = mobileNumber.replace(/\s|-/g, '');
    
        if (!mobileNumber.startsWith('+91')) {
          if (mobileNumber.startsWith('0')) {
            mobileNumber = mobileNumber.substring(1);
          }
          mobileNumber = `+91${mobileNumber}`;
        }
      }
    
      const uri = this.generateUrl({ channel: consulationReqId, name: Drname });
      meetingLink = uri;

      if (mobileNumber) {
        await this.twilioService.sendSms(
          mobileNumber,
          `${patientname} started a video call. ${uri}`,
        );
      }

      let [err, doctorTokenResponse] = await this.notifyService.getDoctorFcmToken([DoctorId]);
      if (err || !doctorTokenResponse?.fcmTokens?.length) {
        console.error('Failed to fetch FCM token for doctor');
      } else {
        const doctorToken = doctorTokenResponse.fcmTokens[0];
        await this.fireBaseService.sendMessage({
          token: doctorToken.fcmToken,
          data: {
            title: `Hi ${Drname}, ${patientname} started video call/chat. Join Now`,
            body: `${patientname} started a video call. ${uri}`,
            collapseKey: 'Video Call',
            sound: `https://development-static-assets.docty.life/uploads/videoCall.mp3`
          },
        });
      }
    }
    
    const res = await Promise.allSettled(notifiers);
    console.log(res, "res");
    return { 
      status: "ok",
      meetingLink: meetingLink
    };
  }
}
