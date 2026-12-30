import { BadRequestException, HttpStatus, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {ServiceBooking} from 'src/app/schema';
import { CreateServiceBookingDto, paginatedDataDto, ServiceBookingStatus, UpdateBookingStatusDto, UpdateServiceBookingDto} from './dto';
import { FileUploadService, MESSAGES } from '@app/common';
import { v4 as uuid } from 'uuid';

@Injectable()
export class ServiceBookingService {

    constructor(
        @InjectModel(ServiceBooking.name) private readonly serviceBookingModel: Model<ServiceBooking>,
        private readonly fileUploadService: FileUploadService,
      ) {}
    
      async createServiceBooking(
        file: Express.Multer.File,
        body: CreateServiceBookingDto,
      ) {
        try {
          const prescriptionUrl = file ? await this.fileUploadService.uploadFile(file) : null;
      
          const booking = new this.serviceBookingModel({
            bookingId: uuid(),
            prescription_file: prescriptionUrl,
            isDeleted: false,
            createdOn: new Date(),
            modifiedOn: new Date(),
            ...body,
          });
      
          return await booking.save();
        } catch (error) {
          throw new Error(`Booking creation failed: ${error.message}`);
        }
      }

      
      async getList(query: paginatedDataDto) {
        try {
          let { page_number, page_size, search } = query;
          page_number = Math.max(1, Number(page_number));
          page_size = Math.max(1, Number(page_size));
      
          const skip = (page_number - 1) * page_size;
          const matchQuery: any = { isDeleted: false };
      
          if (search) {
            matchQuery.$or = [
              { currency: { $regex: search, $options: 'i' } },
              { transaction_id: { $regex: search, $options: 'i' } },
              { notes: { $regex: search, $options: 'i' } }
            ];
          }
      
          const pipeline: any = [
            { $match: matchQuery },
            { $sort: { createdOn: -1 } },
            {
              $lookup: {
                from: 'providerservices',
                localField: 'service_id',
                foreignField: 'providerServiceId',
                as: 'providerServiceDetails'
              }
            },
            {
              $lookup: {
                from: 'medicalproviders',
                localField: 'provider_id',
                foreignField: 'providerId',
                as: 'providerDetails'
              }
            },
            { $unwind: { path: '$providerServiceDetails', preserveNullAndEmptyArrays: true } },
            { $unwind: { path: '$providerDetails', preserveNullAndEmptyArrays: true } },
            {
              $facet: {
                total: [{ $count: 'count' }],
                data: [
                  { $skip: skip },
                  { $limit: page_size },
                  {
                    $project: {
                      _id: 0,
                      bookingId: 1,
                      service_id: 1,
                      provider_id: 1,
                      user_id: 1,
                      booking_mode: 1,
                      booking_date: 1,
                      booking_time: 1,
                      price_paid: 1,
                      currency: 1,
                      payment_status: 1,
                      booking_status: 1,
                      transaction_id: 1,
                      notes: 1,
                      prescription_file: 1,
                      createdOn: 1,
                      modifiedOn: 1,
                      providerServiceDetails: 1,
                      providerDetails: 1
                    }
                  }
                ]
              }
            }
          ];
      
          const [data] = await this.serviceBookingModel.aggregate(pipeline).exec();
      
          return {
            totalRecords: data?.total?.[0]?.count || 0,
            page_number,
            page_size,
            totalPages: Math.ceil((data?.total?.[0]?.count || 0) / page_size),
            data: data?.data || []
          };
        } catch (error) {
          throw new Error(`Error fetching service booking list: ${error.message}`);
        }
      }

      async getById(bookingId: string) {
        try {
          const pipeline = [
            {
              $match: {
                bookingId,
                isDeleted: false,
              },
            },
            {
              $lookup: {
                from: 'providerservices',
                localField: 'service_id',
                foreignField: 'providerServiceId',
                as: 'providerServiceDetails',
              },
            },
            {
              $lookup: {
                from: 'medicalproviders',
                localField: 'provider_id',
                foreignField: 'providerId',
                as: 'providerDetails',
              },
            },
            { $unwind: { path: '$providerServiceDetails', preserveNullAndEmptyArrays: true } },
            { $unwind: { path: '$providerDetails', preserveNullAndEmptyArrays: true } },
            {
              $project: {
                _id: 0,
                bookingId: 1,
                service_id: 1,
                provider_id: 1,
                user_id: 1,
                booking_mode: 1,
                booking_date: 1,
                booking_time: 1,
                price_paid: 1,
                currency: 1,
                payment_status: 1,
                booking_status: 1,
                transaction_id: 1,
                notes: 1,
                prescription_file: 1,
                createdOn: 1,
                modifiedOn: 1,
                providerServiceDetails: 1,
                providerDetails: 1,
              },
            },
          ];
      
          const [result] = await this.serviceBookingModel.aggregate(pipeline).exec();
      
          if (!result) {
            throw new NotFoundException('Service Booking not found');
          }
      
          return result;
        } catch (error) {
          throw new Error(`Error fetching service booking: ${error.message}`);
        }
      }
      
      

      async updateServiceBooking(
        file: Express.Multer.File,
        id: string,
        model: UpdateServiceBookingDto,
      ) {
        try {
          const booking = await this.serviceBookingModel.findOne({
            bookingId: id,
            isDeleted: false,
          });
      
          if (!booking) {
            throw new BadRequestException('Booking not found');
          }
      
          await this.setServiceBooking(file, model, booking);
      
          return {
            statusCode: HttpStatus.OK,
            message: 'Booking updated successfully',
            data: booking,
          };
        } catch (error) {
          throw new InternalServerErrorException(error.message || 'Update failed');
        }
      }
      
      async setServiceBooking(
        file: Express.Multer.File,
        model: UpdateServiceBookingDto,
        booking: any,
      ) {
        const {
          service_id,
          provider_id,
          user_id,
          booking_mode,
          booking_date,
          booking_time,
          price_paid,
          currency,
          payment_status,
          booking_status,
          transaction_id,
          notes,
        } = model;
      
        const isValid = (val: any) =>
          typeof val !== 'undefined' && val !== null && val !== '';
      
        if (isValid(service_id)) booking.service_id = service_id;
        if (isValid(provider_id)) booking.provider_id = provider_id;
        if (isValid(user_id)) booking.user_id = user_id;
        if (isValid(booking_mode)) booking.booking_mode = booking_mode;
        if (isValid(booking_date)) booking.booking_date = booking_date;
        if (isValid(booking_time)) booking.booking_time = booking_time;
        if (isValid(price_paid)) {
          booking.price_paid = price_paid;
        }
        if (isValid(currency)) booking.currency = currency;
        if (isValid(payment_status)) booking.payment_status = payment_status;
        if (isValid(booking_status)) booking.booking_status = booking_status;
        if (isValid(transaction_id)) booking.transaction_id = transaction_id;
        if (isValid(notes)) booking.notes = notes;
      
        if (file) {
          const prescriptionUrl = await this.fileUploadService.uploadFile(file);
          booking.prescription_url = prescriptionUrl;
        }
      
        booking.modifiedOn = new Date();
        await booking.save();
      
        return booking;
      }
        
      async cancelBooking(id: string) {
        try {
          const booking = await this.serviceBookingModel.findOne({
            bookingId: id,
            isDeleted: false,
          });
      
          if (!booking) {
            throw new BadRequestException('Booking not found');
          }
      
          booking.booking_status = ServiceBookingStatus.CANCELLED;
          booking.modifiedOn = new Date();
          await booking.save();
      
          return {
            statusCode: HttpStatus.OK,
            message: 'Booking cancelled successfully',
            data: booking,
          };
        } catch (error) {
          throw new InternalServerErrorException(error.message || 'Cancel failed');
        }
      }
      
      async updateBookingStatus(id: string, model: UpdateBookingStatusDto) {
        try {
          const booking = await this.serviceBookingModel.findOne({
            bookingId: id,
            isDeleted: false,
          });
      
          if (!booking) {
            throw new BadRequestException('Booking not found');
          }
      
          booking.booking_status = model.booking_status;
          booking.modifiedOn = new Date();
          await booking.save();
      
          return {
            statusCode: HttpStatus.OK,
            message: 'Booking status updated successfully',
            data: booking,
          };
        } catch (error) {
          throw new InternalServerErrorException(error.message || 'Update failed');
        }
      }
      
}
