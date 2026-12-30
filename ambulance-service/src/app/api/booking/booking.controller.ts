import {
  Controller,
  Post,
  Body,
  HttpStatus,
  HttpCode,
  Get,
  Param,
  Patch,
  UseGuards,
  Query,
  BadRequestException,
  Res,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiQuery, ApiResponse, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { BookingService } from './booking.service';
import { CreateBookingDto, DoctorRequestDto, BookingStatusDto, VideoCallNotifyDto, VideoCallDto } from './dto';
import { AuthGuard } from './otp-verify/auth.guard';
import { JwtAuthGuard } from 'src/app/helpers/graurds/auth.gaurd';
import { generatePdfFromHtml } from '@app/common';
import { Response } from 'express';
@ApiTags('Booking')
@Controller('booking')
export class BookingController {
  constructor(private readonly bookingService: BookingService) { }

  @Post('/create-booking')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async create(@Body() model: CreateBookingDto) {
    try {
      const data = await this.bookingService.addBooking(model);
      return data;
    } catch (error) {
      throw error.message;
    }
  }

  @Get('/booking/:id')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getById(@Param('id') id: string) {
    try {
      const data = await this.bookingService.bookingDetailsById(id);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Patch('/update-booking/:id')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateBooking(
    @Param('id') id: string,
    @Body() updateData: CreateBookingDto,
  ) {
    try {
      const data = await this.bookingService.updateBookingDetails(id, updateData);
      return data;
    } catch (error) {
      throw error.message;
    }
  }

  @Get('/list')
  @ApiHeader({
      name: 'x-access-token',
      required: true
  })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({
    name: 'bookingDate',
    required: false,
    type: String,
    description: 'Filter bookings by date (YYYY-MM-DD)',
  })
  async getBookingList(
    @Query('status') status?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
    @Query('search') search?: string,
    @Query('skip') skip?: number,
    @Query('limit') limit?: number,
    @Query('bookingDate') bookingDate?: string,
    @Req() req?: any,
  ) {
    try {
      // Extract operatorId from token
      const user = req.user;
      if (!user) {
        throw new BadRequestException('User data not found in request. Please ensure token is valid.');
      }
      
      // Check both operatorId and userId from decoded token
      const operatorId = user.operatorId || user.userId;
      
      if (!operatorId) {
        throw new BadRequestException(`Operator ID not found in token. Available fields: ${Object.keys(user).join(', ')}`);
      }

      // Default sorting by `createdAt` in descending order
      const defaultSort = { createdAt: -1 }; // Most recent first
      const filters: any = status ? { status } : {};

      if (bookingDate) {
        const parsedDate = new Date(bookingDate);
        if (Number.isNaN(parsedDate.getTime())) {
          throw new BadRequestException('Invalid bookingDate format. Use YYYY-MM-DD');
        }
        const startOfDay = new Date(parsedDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(parsedDate);
        endOfDay.setHours(23, 59, 59, 999);
        filters.createdAt = { $gte: startOfDay, $lte: endOfDay };
      }
      
      // Add operatorId filter to show only bookings for this operator
      filters.operatorId = operatorId;
      
      const sort = sortBy ? { [sortBy]: sortOrder === 'desc' ? -1 : 1 } : defaultSort;

      // If `skip` and `limit` are not provided, return all results
      const paginationSkip = skip ? Number(skip) : 0;
      const paginationLimit = limit ? Number(limit) : null; // Return all results if `limit` is not provided

      const data = await this.bookingService.getBookingList(
        filters,
        sort,
        paginationSkip,
        paginationLimit,
        search,
      );
      return data;
    } catch (error) {
      throw error.message || error;
    }
  }

  @Get('/search')
  @ApiHeader({
      name: 'x-access-token',
      required: true
  })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'search', required: true, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async searchBookings(
    @Query('search') search: string,
    @Query('status') status?: string,
    @Query('skip') skip?: number,
    @Query('limit') limit?: number,
    @Req() req?: any,
  ) {
    try {
      const user = req.user;
      if (!user) {
        throw new BadRequestException('User data not found in request. Please ensure token is valid.');
      }

      const operatorId = user.operatorId || user.userId;
      if (!operatorId) {
        throw new BadRequestException(`Operator ID not found in token. Available fields: ${Object.keys(user).join(', ')}`);
      }

      if (!search || !search.trim()) {
        throw new BadRequestException('search query is required');
      }

      const data = await this.bookingService.searchBookings(
        operatorId,
        search,
        status,
        skip ? Number(skip) : 0,
        limit ? Number(limit) : null,
      );
      return data;
    } catch (error) {
      throw error.message || error;
    }
  }

  @Get('/:driverId')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'skip', required: false, type: Number, description: 'Number of records to skip' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of records to return' })
  async getBookingsByDriverId(
    @Param('driverId') driverId: string,
    @Query('skip') skip?: number,
    @Query('limit') limit?: number
  ) {
    if (!driverId || driverId === ':driverId' || driverId.includes('{')) {
      throw new BadRequestException('Valid driver ID is required');
    }

    try {
      const data = await this.bookingService.getBookingsByDriverId(
        driverId,
        skip ? Number(skip) : 0,
        limit ? Number(limit) : 10
      );
      return data;
    } catch (error) {
      throw new BadRequestException(error.message || 'Unexpected error');
    }
  }

  @Post('/doctor-accept')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async doctorAccept(@Body() doctorRequest: DoctorRequestDto) {
    try {
      if (!['accept', 'reject'].includes(doctorRequest.status)) {
        throw new BadRequestException('Invalid status. Only "accept" or "reject" are allowed');
      }

      const response = await this.bookingService.updateBookingWithDoctorDetails(doctorRequest);
      return response;
    } catch (error) {
      throw error;
    }
  }

  @Get('/customer/bookinglist/:id')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getByCustomerId(@Param('id') id: string) {
    try {
      const data = await this.bookingService.customerBookingList(id);
      return data;
    } catch (error) {
      throw error;
    }
  }

  @Patch('/update-bookingStatus/:id')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateBookingStatus(
    @Param('id') id: string,
    @Body() updateData: BookingStatusDto,
  ) {
    try {
      const data = await this.bookingService.updateBookingStatus(id, updateData);
      return data;
    } catch (error) {
      throw error.message;
    }
  }

  @Post('/videocall-notify')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async videocallNotify(
    @Body() model: VideoCallNotifyDto,
  ) {
    try {
      const data = await this.bookingService.videocallNotify( model);
      return data;
    } catch (error) {
      throw error.message;
    }
  }

  @Post('/video-call')
  // @ApiHeader({
//     name: 'x-access-token',
//     required: true
// })
  // @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create video call and get meeting link' })
  @ApiResponse({ status: 200, description: 'Video call created successfully with meeting link' })
  async videocallPatientDoctor(@Body() model: VideoCallDto) {
    try {
      const response: any = await this.bookingService.videocallOnetoOne(model);
      if (!response) {
        return {
          status: false,
          message: 'Video call failed',
          meetingLink: null,
          data: null
        };
      }
      return {
        status: response.status === "ok",
        message: response.status === "ok" ? "Video call created successfully" : response.message || "Video call failed",
        meetingLink: response.meetingLink || null,
        data: response
      };
    } catch (error) {
      throw error;
    }
  }
 
}