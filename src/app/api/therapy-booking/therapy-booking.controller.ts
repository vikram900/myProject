import { Controller, Post, Body, Get, Query, BadRequestException, Param, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { TherapyBookingService } from './therapy-booking.service';
import { CreateTherapyBookingDto, TherapyBookingGetAll, UpdateTherapyBookingStatusDto } from './dto';

@ApiTags('therapy-booking')
@Controller('therapy-booking')
export class TherapyBookingController {
  constructor(private readonly therapyBookingService: TherapyBookingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a therapy booking' })
  @ApiResponse({ status: 201, description: 'Therapy booking created successfully' })
  async create(@Body() dto: CreateTherapyBookingDto) {
    return this.therapyBookingService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all therapy bookings with pagination and search' })
  @ApiResponse({ status: 200, description: 'Returns paginated therapy bookings' })
  async get(@Query() model: TherapyBookingGetAll) {
    return this.therapyBookingService.get(model);
  }

  @Get('by-user')
  @ApiOperation({ summary: 'Get therapy bookings by user_id or phone' })
  @ApiResponse({ status: 200, description: 'Returns therapy bookings for a user' })
  @ApiQuery({ name: 'user_id', required: false, description: 'User ID. Provide either user_id or phone, but not both.' })
  @ApiQuery({ name: 'phone', required: false, description: 'Phone number. Provide either user_id or phone, but not both.' })
  async getByUser(@Query('user_id') user_id?: string, @Query('phone') phone?: string) {
    if ((user_id && phone) || (!user_id && !phone)) {
      throw new BadRequestException('You must provide either user_id or phone, but not both.');
    }
    return this.therapyBookingService.getByUser({ user_id, phone });
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get therapy booking by ID' })
  @ApiResponse({ status: 200, description: 'Returns a therapy booking by its ID' })
  async getById(@Param('id') id: string) {
    return this.therapyBookingService.getById(id);
  }

  @Patch('/status/:therapyBookingId')
  @ApiOperation({ summary: 'Update therapy booking status' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  async updateStatus(
    @Param('therapyBookingId') therapyBookingId: string,
    @Body() dto: UpdateTherapyBookingStatusDto
  ) {
    return this.therapyBookingService.updateStatus(therapyBookingId, dto);
  }
}
