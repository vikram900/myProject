import { Controller, Post, Body, Query, Get, BadRequestException, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ConsultationEmotionService } from './consultation-emotion.service';
import { CreateConsultationEmotionDto,ConsultationEmotionGetAll } from './dto';

@ApiTags('consultation-emotion')
@Controller('consultation-emotion')
export class ConsultationEmotionController {
  constructor(private readonly consultationEmotionService: ConsultationEmotionService) {}

  @Post()
  @ApiOperation({ summary: 'Create a consultation emotion record' })
  @ApiResponse({ status: 201, description: 'Consultation emotion saved successfully' })
  async create(@Body() dto: CreateConsultationEmotionDto) {
    return this.consultationEmotionService.create(dto);
  }

  @Get('summary')
  async getSummary(@Query('consultation_id') consultation_id: string) {
    return this.consultationEmotionService.getAveragesByConsultationId(consultation_id);
  }
  @Get('/all')
  @ApiOperation({ summary: 'Get all consultation emotions with pagination and search' })
  @ApiResponse({ status: 200, description: 'Returns paginated consultation emotion' })
  async get(@Query() model: ConsultationEmotionGetAll) {
    return this.consultationEmotionService.get(model);
  }

  // @Get('by-user')
  // @ApiOperation({ summary: 'Get consualtation emotioj bookings by user_id or phone' })
  // @ApiResponse({ status: 200, description: 'Returns consualtation emotion bookings for a user' })
  // @ApiQuery({ name: 'user_id', required: false, description: 'User ID. Provide either user_id or phone, but not both.' })
  // @ApiQuery({ name: 'phone', required: false, description: 'Phone number. Provide either user_id or phone, but not both.' })
  // async getByUser(@Query('user_id') user_id?: string, @Query('phone') phone?: string) {
  //   if ((user_id && phone) || (!user_id && !phone)) {
  //     throw new BadRequestException('You must provide either user_id or phone, but not both.');
  //   }
  //   return this.consultationEmotionService.getByUser({ user_id, phone });
  // }

  @Get('/:id')
  @ApiOperation({ summary: 'Get consualtation emotion booking by ID' })
  @ApiResponse({ status: 200, description: 'Returns a consualtation emotion booking by its ID' })
  async getById(@Param('id') id: string) {
    return this.consultationEmotionService.getById(id);
  }
}
