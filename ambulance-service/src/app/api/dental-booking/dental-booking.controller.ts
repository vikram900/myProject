import { Controller, Post, Body, Get, Query, BadRequestException, Param,Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { DentalBookingService } from './dental-booking.service';
import { CreateDentalBookingDto, DentalBookingGetAll, UpdateDentalBookingStatusDto } from './dto';

@ApiTags('dental-booking')
@Controller('dental-booking')
export class DentalBookingController {
  constructor(private readonly dentalBookingService: DentalBookingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a dental booking' })
  @ApiResponse({ status: 201, description: 'Dental booking created successfully' })
  async create(@Body() dto: CreateDentalBookingDto) {
    return this.dentalBookingService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all dental bookings with pagination and search' })
  @ApiResponse({ status: 200, description: 'Returns paginated dental bookings' })
  async get(@Query() model: DentalBookingGetAll) {
    return this.dentalBookingService.get(model);
  }

  @Get('by-user')
  @ApiOperation({ summary: 'Get dental bookings by user_id or phone' })
  @ApiResponse({ status: 200, description: 'Returns dental bookings for a user' })
  @ApiQuery({ name: 'user_id', required: false, description: 'User ID. Provide either user_id or phone, but not both.' })
  @ApiQuery({ name: 'phone', required: false, description: 'Phone number. Provide either user_id or phone, but not both.' })
  async getByUser(@Query('user_id') user_id?: string, @Query('phone') phone?: string) {
    if ((user_id && phone) || (!user_id && !phone)) {
      throw new BadRequestException('You must provide either user_id or phone, but not both.');
    }
    return this.dentalBookingService.getByUser({ user_id, phone });
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get denatal booking by ID' })
  @ApiResponse({ status: 200, description: 'Returns a dematal booking by its ID' })
  async getById(@Param('id') id: string) {
    return this.dentalBookingService.getById(id);
  }

  @Patch('/status/:dentalBookingId')
  @ApiOperation({ summary: 'Update dental  status' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  async updateStatus(
    @Param('dentalBookingId') dentalBookingId: string,
    @Body() dto: UpdateDentalBookingStatusDto
  ) {
    return this.dentalBookingService.updateStatus(dentalBookingId, dto);
  }
}
