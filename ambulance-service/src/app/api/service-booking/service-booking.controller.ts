import { Controller, Post, UploadedFile, UseInterceptors, Body, Get, Param, UploadedFiles, Patch, Delete, HttpCode, HttpStatus, Query, Put } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ServiceBookingService } from './service-booking.service';
import {  paginatedDataDto,CreateServiceBookingDto, UpdateServiceBookingDto, UpdateBookingStatusDto } from './dto';
import { memoryStorage } from 'multer';
import { ApiConsumes, ApiTags } from '@nestjs/swagger';
@ApiTags('service-booking')
@Controller('service-booking')
export class ServiceBookingController {
    
    constructor(private readonly serviceBookingService:ServiceBookingService) { }

    @Post('provider-services')
    @HttpCode(HttpStatus.OK)
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
    async uploadFile(
        @UploadedFile() file: Express.Multer.File,
        @Body() body: CreateServiceBookingDto,
    ) {
        return this.serviceBookingService.createServiceBooking(file, body);
    }

    @Get('bookings')
    @HttpCode(HttpStatus.OK)
    async getList(@Query() query: paginatedDataDto) {
        try {
            const data = await this.serviceBookingService.getList(query)
            return {
                message: " service booking list get successfully",
                data: data
            }
        } catch (error) {
            throw (error)
        }
    }

    @Get('service-booking/:id')
@HttpCode(HttpStatus.OK)
async getBookingById(@Param('id') id: string) {
  try {
    const data = await this.serviceBookingService.getById(id);
    return {
      message: 'Service booking fetched successfully',
      data,
    };
  } catch (error) {
    throw error;
  }
}


    @Put('provider-services/:id')
@ApiConsumes('multipart/form-data')
@UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
async updateBooking(
  @Param('id') id: string,
  @UploadedFile() file: Express.Multer.File,
  @Body() body: UpdateServiceBookingDto,
) {
  return this.serviceBookingService.updateServiceBooking( file,id, body);
}

@Put('bookings/:id/cancel')
async cancelBooking(@Param('id') id: string) {
  return this.serviceBookingService.cancelBooking(id);
}

@Put('bookings/:id/status')
async updateBookingStatus(
  @Param('id') id: string,
  @Body() body: UpdateBookingStatusDto,
) {
  return this.serviceBookingService.updateBookingStatus(id, body);
}


}
