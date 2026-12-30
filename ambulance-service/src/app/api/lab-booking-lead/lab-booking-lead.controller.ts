import { Controller, Post, Body,Query,Get, Patch, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreateTestBookingDto,TestBookingGetAll, UpdateTestBookingStatusDto } from './dto';
import { LabBookingLeadService } from './lab-booking-lead.service';
@ApiTags('Lab Bookings')
@Controller('lab-bookings')
export class LabBookingLeadController {
  constructor(private readonly testBookingService: LabBookingLeadService) {}

  @Post()
  @ApiOperation({ summary: 'Book a lab test' })
  @ApiResponse({ status: 201, description: 'Test booking created successfully' })
  async create(@Body() dto: CreateTestBookingDto) {
    return this.testBookingService.create(dto);
  }

  @Get('/')
  async get(@Query() model: TestBookingGetAll) {
    return this.testBookingService.get(model);
  }

  @Patch('/status/:labBookingId')
  async updateStatus(@Param('labBookingId') labBookingId: string, @Body() dto: UpdateTestBookingStatusDto) {
    return this.testBookingService.updateStatus(labBookingId, dto);
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get lab booking by ID' })
  @ApiResponse({ status: 200, description: 'Returns a lab booking by its ID' })
  async getById(@Param('id') id: string) {
    return this.testBookingService.getById(id);
  }
}
