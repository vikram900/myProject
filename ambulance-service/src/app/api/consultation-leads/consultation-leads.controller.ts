import { Controller, Post, Body, Get, Query, BadRequestException, Param, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ConsultationLeadsService } from './consultation-leads.service';
import { CreateConsultationLeadDto } from './dto';
import { ConsultationLeadGetAll } from './dto';
import { UpdateConsultationLeadStatusDto } from './dto';

@ApiTags('consultation-leads')
@Controller('consultation-leads')
export class ConsultationLeadsController {
  constructor(private readonly consultationLeadsService: ConsultationLeadsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a consultation lead' })
  @ApiResponse({ status: 201, description: 'Consultation lead created successfully' })
  async create(@Body() dto: CreateConsultationLeadDto) {
    return this.consultationLeadsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all consultation leads with pagination and search' })
  @ApiResponse({ status: 200, description: 'Returns paginated consultation leads' })
  async get(@Query() model: ConsultationLeadGetAll) {
    return this.consultationLeadsService.get(model);
  }


  @Get('by-user')
  @ApiOperation({ summary: 'Get consualtation bookings by user_id or phone' })
  @ApiResponse({ status: 200, description: 'Returns consualtation bookings for a user' })
  @ApiQuery({ name: 'user_id', required: false, description: 'User ID. Provide either user_id or phone, but not both.' })
  @ApiQuery({ name: 'phone', required: false, description: 'Phone number. Provide either user_id or phone, but not both.' })
  async getByUser(@Query('user_id') user_id?: string, @Query('phone') phone?: string) {
    if ((user_id && phone) || (!user_id && !phone)) {
      throw new BadRequestException('You must provide either user_id or phone, but not both.');
    }
    return this.consultationLeadsService.getByUser({ user_id, phone });
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get consualtation booking by ID' })
  @ApiResponse({ status: 200, description: 'Returns a consualtation booking by its ID' })
  async getById(@Param('id') id: string) {
    return this.consultationLeadsService.getById(id);
  }
  
  @Patch('/status/:consultationLeadId')
  @ApiOperation({ summary: 'Update consultation lead status' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  async updateStatus(
    @Param('consultationLeadId') consultationLeadId: string,
    @Body() dto: UpdateConsultationLeadStatusDto
  ) {
    return this.consultationLeadsService.updateStatus(consultationLeadId, dto);
  }
}
