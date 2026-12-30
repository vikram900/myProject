import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { InvoiceTemplate } from 'src/app/schema/invoicetemplate.schema';
import { CreateInvoiceTemplateDto, UpdateInvoiceTemplateDto } from './dto';
import { v4 as uuid } from 'uuid';
import { parse } from 'path';
import { BookingService } from '../booking/booking.service';
import { generatePdfFromHtml } from '@app/common';
import { Response } from 'express';
import { readFileSync } from 'fs';
import path from 'path';

@Injectable()
export class InvoiceTemplateService {
  constructor(
    @InjectModel(InvoiceTemplate.name)
    private invoiceTemplateModel: Model<InvoiceTemplate>,
    private bookingService: BookingService,
  ) {}

  
  private generateInvoiceNumber(): string {
    const randomDigits = Math.floor(1000 + Math.random() * 9000); 
    return `INV${randomDigits}`;
  }

  async create(createInvoiceTemplateDto: CreateInvoiceTemplateDto) {
    try {
      // Fetch booking data using BookingService to get comprehensive booking details
      const bookingData = await this.bookingService.bookingDetailsById(createInvoiceTemplateDto.bookingId);
      console.log(bookingData,"bookingData"); 

      // const totalDistance = parseFloat(bookingData.totalDistance) || 0;
      // const minBilled = parseFloat(bookingData.minbilled) || 0;
      
      // const ratePerKm = parseFloat(bookingData.price) || 0; 
      // const calculatedPrice = totalDistance * ratePerKm;
      //  price info ================== 
      let price = bookingData.price
      let minBilled = bookingData.minbilled
      let totalPrice = bookingData.totalPrice
      // customer details
      const customerName = bookingData.customer[0]?.fullName
      const customerPhone = bookingData.customer[0]?.phone_number
      // operator info
      const OperatorPhone = bookingData.operatorDetails[0].phoneNumber
      const OperatorEmail = bookingData.operatorDetails[0].email
      // ambulance info
      const AmbulanceNumber = bookingData.ambulanceDetails.registrationNumber
      const operatorName = bookingData.operatorDetails[0].firstName + " " + bookingData.operatorDetails[0].lastName;
      const PickupAddress = bookingData.pickup?.[0]?.[0]?.location
    const  DropAddress = bookingData.drop[0]?.[0]?.location
      
      // const calculatedTotalPrice = Math.max(calculatedPrice, minBilled);

      const dataset = Object.assign(createInvoiceTemplateDto, {
        id: uuid(),
        isDeleted: false,
        invoiceNumber: this.generateInvoiceNumber(),
        // Add booking data to invoice template+
        price: price.toString(),
        totalDistance: bookingData.totalDistance,
        totalPrice: totalPrice,
        minbilled: minBilled,
        operatorName: operatorName,
        PickupAddress: PickupAddress,
        DropAddress: DropAddress,
        customerName: customerName,
        customerPhone: customerPhone,
        operatorPhone: OperatorPhone,
        operatorEmail: OperatorEmail,
        ambulanceNumber: AmbulanceNumber,
      });

      const data = await this.invoiceTemplateModel.create(dataset);
      return {
        success: true,
        message: 'Invoice template created successfully',
        data,
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async findAll(
    filters: any = {},
    sort: any = { createdAt: -1 },
    skip: number = 0,
    limit?: number,
  ) {
    try {
      // Add soft delete filter
      const queryFilters = { ...filters, isDeleted: { $ne: true } };
      
      let query = this.invoiceTemplateModel.find(queryFilters).sort(sort);
      
      if (skip > 0) {
        query = query.skip(skip);
      }
      
      if (limit) {
        query = query.limit(limit);
      }

      const data = await query.exec();
      const total = await this.invoiceTemplateModel.countDocuments(queryFilters);

      return {
        success: true,
        message: 'Invoice templates retrieved successfully',
        data,
        total,
        skip,
        limit,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async findOne(id: string) {
    try {
      const data = await this.invoiceTemplateModel.findOne({
        id,
        isDeleted: { $ne: true },
      });

      if (!data) {
        throw new NotFoundException('Invoice template not found');
      }

      return {
        success: true,
        message: 'Invoice template retrieved successfully',
        data,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async findByUserId(userId: string) {
    try {
      const data = await this.invoiceTemplateModel.find({
        user_id: userId,
        isDeleted: { $ne: true },
      }).sort({ createdAt: -1 });

      return {
        success: true,
        message: 'Invoice templates retrieved successfully',
        data,
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async update(id: string, updateInvoiceTemplateDto: UpdateInvoiceTemplateDto) {
    try {
      const existingTemplate = await this.invoiceTemplateModel.findOne({
        id,
        isDeleted: { $ne: true },
      });

      if (!existingTemplate) {
        throw new NotFoundException('Invoice template not found');
      }

      const updateData = {
        ...updateInvoiceTemplateDto,
        modifiedOn: new Date(),
      };

      const data = await this.invoiceTemplateModel.findOneAndUpdate(
        { id },
        updateData,
        { new: true },
      );

      return {
        success: true,
        message: 'Invoice template updated successfully',
        data,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async remove(id: string) {
    try {
      const existingTemplate = await this.invoiceTemplateModel.findOne({
        id,
        isDeleted: { $ne: true },
      });

      if (!existingTemplate) {
        throw new NotFoundException('Invoice template not found');
      }

      // Soft delete
      await this.invoiceTemplateModel.findOneAndUpdate(
        { id },
        { isDeleted: true, modifiedOn: new Date() },
      );

      return {
        success: true,
        message: 'Invoice template deleted successfully',
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async hardDelete(id: string) {
    try {
      const existingTemplate = await this.invoiceTemplateModel.findOne({ id });

      if (!existingTemplate) {
        throw new NotFoundException('Invoice template not found');
      }

      await this.invoiceTemplateModel.findOneAndDelete({ id });

      return {
        success: true,
        message: 'Invoice template permanently deleted successfully',
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(error.message);
    }
  }

  async generateFile(res: Response, bookingId: string) {
    try {
      // Get invoice template data
      const invoiceTemplate = await this.invoiceTemplateModel.findOne({ 
        bookingId: bookingId,
        isDeleted: { $ne: true } 
      });

      if (!invoiceTemplate) {
        throw new NotFoundException('Invoice template not found for this booking');
      }

      // Get comprehensive booking details using BookingService
      const bookingData = await this.bookingService.bookingDetailsById(bookingId);
      // console.log(bookingData,"bookingData");
      
      let html = readFileSync(path.join(process.cwd(), 'src/static/ambulance-invoice.html'), 'utf-8');

      // Use totalDistance from booking data
      const distance = bookingData.totalDistance || 'N/A';

      // Format service date and time
      const serviceDate = invoiceTemplate.createdAt ? new Date(invoiceTemplate.createdAt).toLocaleDateString('en-GB') : 'N/A';
      const serviceTime = invoiceTemplate.createdAt ? new Date(invoiceTemplate.createdAt).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }) : 'N/A';

      // Format invoice date (current date)
      const invoiceDate = new Date().toLocaleDateString('en-GB');

      // Get operator details from booking data
      const operatorDetails = bookingData.operatorDetails?.[0] || {};
      const operatorName = `${operatorDetails.firstName || ''} ${operatorDetails.lastName || ''}`.trim();
    
      // Get ambulance details from booking data
      const ambulanceDetails = bookingData.ambulanceDetails?.[0] || {};

      const payload = {
        fullName: bookingData.customer?.[0]?.fullName || 'N/A',
        PHONE_NUMBER: bookingData.customer?.[0]?.phone_number || 'N/A',
        INVOICE_NUMBER: invoiceTemplate.invoiceNumber || 'N/A',
        PickupAddress: bookingData.pickup?.[0]?.location || 'N/A',
        DropAddress: bookingData.drop?.[0]?.location || 'N/A',
        BookingId: bookingData.id || 'N/A',
        SERVICE_DATE: serviceDate,
        SERVICE_TIME: serviceTime,
        INVOICE_DATE: invoiceDate,
        OperatorName: operatorName || 'N/A',
        OperatorPhone: operatorDetails.phoneNumber || 'N/A',
        OperatorEmail: operatorDetails.email || 'N/A',
        AmbulanceNumber: ambulanceDetails.registrationNumber || 'N/A',
        // Add pricing information from invoice template
        TOTAL_PRICE: invoiceTemplate.totalPrice || 'N/A',
        PRICE_PER_KM: invoiceTemplate.price || 'N/A',
        MIN_BILLED: invoiceTemplate.minbilled || 'N/A',
        DISTANCE: invoiceTemplate.totalDistance || 'N/A',
        payment_mode: invoiceTemplate.payment_mode || 'N/A',
      };

      Object.keys(payload).forEach((key) => {
        html = html.replace(new RegExp(`{{${key}}}`, 'g'), payload[key] || 'N/A');
      });

      const buff = await generatePdfFromHtml(html);

      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=invoice-${bookingData.id}.pdf`,
        'Content-Length': buff.length,
      });

      res.end(buff);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error generating invoice: ${error.message}`);
    }
  }
}
