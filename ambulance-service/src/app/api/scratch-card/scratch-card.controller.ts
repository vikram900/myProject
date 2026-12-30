import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  HttpCode,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { ScratchCardService } from './scratch-card.service';
import { CreateScratchCardDto, UpdateScratchCardDto, QueryScratchCardDto, CreateActivityMasterDto, UpdateActivityMasterDto, QueryActivityMasterDto, CreatePartnerMasterDto, UpdatePartnerMasterDto, QueryPartnerMasterDto } from './dto';

@ApiTags('Scratch Card')
@Controller('scratch-card')
export class ScratchCardController {
  constructor(private readonly scratchCardService: ScratchCardService) {}

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Create a new scratch card' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Welcome Bonus Card' },
        description: { type: 'string', example: 'Scratch to win a welcome bonus!' },
        reward_type: { 
          type: 'string', 
          enum: ['coins', 'cash', 'partner_offer'],
          example: 'coins' 
        },
        reward_value: { type: 'number', example: 100 },
        min_activity_points: { type: 'number', example: 0 },
        probability: { type: 'number', example: 100, minimum: 0, maximum: 100 },
        is_network_offer: { type: 'boolean', example: true },
        partner_id: { type: 'string', example: null },
        valid_days: { type: 'number', example: 30 },
        terms_url: { type: 'string', example: '/terms/welcome' },
        status: { 
          type: 'string', 
          enum: ['active', 'inactive', 'expired'],
          example: 'active' 
        },
        image: {
          type: 'string',
          format: 'binary',
          description: 'Card image file (JPG, PNG, GIF) - Max 5MB'
        }
      },
      required: ['name', 'description', 'reward_type', 'reward_value', 'probability', 'valid_days']
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Scratch card created successfully',
    schema: {
      example: {
        _id: '507f1f77bcf86cd799439011',
        name: 'Welcome Bonus Card',
        description: 'Scratch to win a welcome bonus!',
        reward_type: 'coins',
        reward_value: 100,
        min_activity_points: 0,
        probability: 100,
        is_network_offer: true,
        partner_id: null,
        valid_days: 30,
        image_url: '/uploads/cards/welcome_1234567890.png',
        terms_url: '/terms/welcome',
        status: 'active',
        created_at: '2025-01-17T10:00:00.000Z',
        updated_at: '2025-01-17T10:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data or file' })
  async create(
    @Body() createScratchCardDto: CreateScratchCardDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({ fileType: /image\/(jpeg|jpg|png|gif)/ }),
        ],
        fileIsRequired: false,
      }),
    )
    image?: Express.Multer.File,
  ) {
    return await this.scratchCardService.create(createScratchCardDto, image);
  }

  @Get()
  @ApiOperation({ summary: 'Get all scratch cards with pagination and filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by name or description' })
  @ApiQuery({ name: 'reward_type', required: false, enum: ['coins', 'cash', 'partner_offer'], description: 'Filter by reward type' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive', 'expired'], description: 'Filter by status' })
  @ApiQuery({ name: 'is_network_offer', required: false, type: Boolean, description: 'Filter by network offers' })
  @ApiQuery({ name: 'partner_id', required: false, type: String, description: 'Filter by partner ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Scratch cards retrieved successfully',
    schema: {
      example: {
        data: [
          {
            _id: '507f1f77bcf86cd799439011',
            name: 'Welcome Bonus Card',
            description: 'Scratch to win a welcome bonus!',
            reward_type: 'coins',
            reward_value: 100,
            min_activity_points: 0,
            probability: 100,
            is_network_offer: true,
            partner_id: null,
            valid_days: 30,
            image_url: '/assets/cards/welcome.png',
            terms_url: '/terms/welcome',
            status: 'active',
            created_at: '2025-01-17T10:00:00.000Z',
            updated_at: '2025-01-17T10:00:00.000Z'
          }
        ],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1
      }
    }
  })
  async findAll(@Query() query: QueryScratchCardDto) {
    return await this.scratchCardService.findAll(query);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active scratch cards' })
  @ApiResponse({ 
    status: 200, 
    description: 'Active scratch cards retrieved successfully' 
  })
  async getActiveCards() {
    return await this.scratchCardService.getActiveCards();
  }


  @Get(':id')
  @ApiOperation({ summary: 'Get a specific scratch card by ID' })
  @ApiParam({ name: 'id', description: 'Scratch card ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Scratch card retrieved successfully',
    schema: {
      example: {
        _id: '507f1f77bcf86cd799439011',
        name: 'Welcome Bonus Card',
        description: 'Scratch to win a welcome bonus!',
        reward_type: 'coins',
        reward_value: 100,
        min_activity_points: 0,
        probability: 100,
        is_network_offer: true,
        partner_id: null,
        valid_days: 30,
        image_url: '/assets/cards/welcome.png',
        terms_url: '/terms/welcome',
        status: 'active',
        created_at: '2025-01-17T10:00:00.000Z',
        updated_at: '2025-01-17T10:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Scratch card not found' })
  async findOne(@Param('id') id: string) {
    return await this.scratchCardService.findOne(id);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({ summary: 'Update a scratch card' })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'id', description: 'Scratch card ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Updated Welcome Bonus Card' },
        description: { type: 'string', example: 'Updated description' },
        reward_type: { 
          type: 'string', 
          enum: ['coins', 'cash', 'partner_offer']
        },
        reward_value: { type: 'number', example: 150 },
        min_activity_points: { type: 'number', example: 0 },
        probability: { type: 'number', example: 100, minimum: 0, maximum: 100 },
        is_network_offer: { type: 'boolean', example: true },
        partner_id: { type: 'string', example: null },
        valid_days: { type: 'number', example: 30 },
        terms_url: { type: 'string', example: '/terms/welcome' },
        status: { 
          type: 'string', 
          enum: ['active', 'inactive', 'expired']
        },
        image: {
          type: 'string',
          format: 'binary',
          description: 'Card image file (JPG, PNG, GIF) - Max 5MB (optional)'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Scratch card updated successfully',
    schema: {
      example: {
        _id: '507f1f77bcf86cd799439011',
        name: 'Updated Welcome Bonus Card',
        description: 'Updated description',
        reward_type: 'coins',
        reward_value: 150,
        min_activity_points: 0,
        probability: 100,
        is_network_offer: true,
        partner_id: null,
        valid_days: 30,
        image_url: '/uploads/cards/updated_welcome_1234567890.png',
        terms_url: '/terms/welcome',
        status: 'active',
        created_at: '2025-01-17T10:00:00.000Z',
        updated_at: '2025-01-17T11:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Scratch card not found' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data or file' })
  async update(
    @Param('id') id: string, 
    @Body() updateScratchCardDto: UpdateScratchCardDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({ fileType: /image\/(jpeg|jpg|png|gif)/ }),
        ],
        fileIsRequired: false,
      }),
    )
    image?: Express.Multer.File,
  ) {
    return await this.scratchCardService.update(id, updateScratchCardDto, image);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a scratch card' })
  @ApiParam({ name: 'id', description: 'Scratch card ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Scratch card deleted successfully',
    schema: {
      example: {
        message: 'Scratch card deleted successfully'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Scratch card not found' })
  async remove(@Param('id') id: string) {
    return await this.scratchCardService.remove(id);
  }

  // Activity Master Endpoints
  @Post('activity')
  @ApiOperation({ summary: 'Create a new activity' })
  @ApiResponse({ 
    status: 201, 
    description: 'Activity created successfully',
    schema: {
      example: {
        _id: '507f1f77bcf86cd799439011',
        activity_id: 'activity_1234567890abcdef',
        activity_code: 'BOOK_CONSULT',
        title: 'Book Consultation',
        description: 'Book a doctor consultation',
        reward_eligible: true,
        points: 10,
        cooldown_hours: 24,
        created_at: '2025-01-17T10:00:00.000Z',
        updated_at: '2025-01-17T10:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  async createActivity(@Body() createActivityMasterDto: CreateActivityMasterDto) {
    return await this.scratchCardService.createActivity(createActivityMasterDto);
  }

  @Get('activity')
  @ApiOperation({ summary: 'Get all activities with pagination and filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by title, description, or activity code' })
  @ApiQuery({ name: 'reward_eligible', required: false, type: Boolean, description: 'Filter by reward eligibility' })
  @ApiQuery({ name: 'min_points', required: false, type: Number, description: 'Filter by minimum points' })
  @ApiResponse({ 
    status: 200, 
    description: 'Activities retrieved successfully'
  })
  async findAllActivities(@Query() query: QueryActivityMasterDto) {
    return await this.scratchCardService.findAllActivities(query);
  }

  @Get('activity/reward-eligible')
  @ApiOperation({ summary: 'Get all reward eligible activities' })
  @ApiResponse({ 
    status: 200, 
    description: 'Reward eligible activities retrieved successfully' 
  })
  async getRewardEligibleActivities() {
    return await this.scratchCardService.getRewardEligibleActivities();
  }

  @Get('activity/code/:activityCode')
  @ApiOperation({ summary: 'Get activities by activity code' })
  @ApiParam({ name: 'activityCode', description: 'Activity code' })
  @ApiResponse({ 
    status: 200, 
    description: 'Activities by code retrieved successfully' 
  })
  async getActivitiesByCode(@Param('activityCode') activityCode: string) {
    return await this.scratchCardService.getActivitiesByCode(activityCode);
  }

  @Get('activity/:id')
  @ApiOperation({ summary: 'Get a specific activity by ID' })
  @ApiParam({ name: 'id', description: 'Activity ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Activity retrieved successfully',
    schema: {
      example: {
        _id: '507f1f77bcf86cd799439011',
        activity_id: 'activity_1234567890abcdef',
        activity_code: 'BOOK_CONSULT',
        title: 'Book Consultation',
        description: 'Book a doctor consultation',
        reward_eligible: true,
        points: 10,
        cooldown_hours: 24,
        created_at: '2025-01-17T10:00:00.000Z',
        updated_at: '2025-01-17T10:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Activity not found' })
  async findOneActivity(@Param('id') id: string) {
    return await this.scratchCardService.findOneActivity(id);
  }

  @Patch('activity/:id')
  @ApiOperation({ summary: 'Update an activity' })
  @ApiParam({ name: 'id', description: 'Activity ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Activity updated successfully'
  })
  @ApiResponse({ status: 404, description: 'Activity not found' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  async updateActivity(@Param('id') id: string, @Body() updateActivityMasterDto: UpdateActivityMasterDto) {
    return await this.scratchCardService.updateActivity(id, updateActivityMasterDto);
  }

  @Delete('activity/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete an activity' })
  @ApiParam({ name: 'id', description: 'Activity ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Activity deleted successfully',
    schema: {
      example: {
        message: 'Activity deleted successfully'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Activity not found' })
  async removeActivity(@Param('id') id: string) {
    return await this.scratchCardService.removeActivity(id);
  }

  // Partner Master Endpoints
  @Post('partner')
  @ApiOperation({ summary: 'Create a new partner' })
  @ApiResponse({ 
    status: 201, 
    description: 'Partner created successfully',
    schema: {
      example: {
        _id: '507f1f77bcf86cd799439011',
        partner_id: 'partner_1234567890abcdef',
        name: 'FitKart',
        logo_url: '/logos/fitkart.png',
        contact_email: 'support@fitkart.com',
        offer_url: 'https://fitkart.com/docty-offers',
        redemption_api: 'https://fitkart.com/api/redeem',
        status: 'active',
        created_at: '2025-01-17T10:00:00.000Z',
        updated_at: '2025-01-17T10:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  async createPartner(@Body() createPartnerMasterDto: CreatePartnerMasterDto) {
    return await this.scratchCardService.createPartner(createPartnerMasterDto);
  }

  @Get('partner')
  @ApiOperation({ summary: 'Get all partners with pagination and filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by name or contact email' })
  @ApiQuery({ name: 'status', required: false, enum: ['active', 'inactive', 'suspended'], description: 'Filter by status' })
  @ApiResponse({ 
    status: 200, 
    description: 'Partners retrieved successfully'
  })
  async findAllPartners(@Query() query: QueryPartnerMasterDto) {
    return await this.scratchCardService.findAllPartners(query);
  }

  @Get('partner/active')
  @ApiOperation({ summary: 'Get all active partners' })
  @ApiResponse({ 
    status: 200, 
    description: 'Active partners retrieved successfully' 
  })
  async getActivePartners() {
    return await this.scratchCardService.getActivePartners();
  }

  @Get('partner/status/:status')
  @ApiOperation({ summary: 'Get partners by status' })
  @ApiParam({ name: 'status', enum: ['active', 'inactive', 'suspended'], description: 'Partner status' })
  @ApiResponse({ 
    status: 200, 
    description: 'Partners by status retrieved successfully' 
  })
  async getPartnersByStatus(@Param('status') status: string) {
    return await this.scratchCardService.getPartnersByStatus(status);
  }

  @Get('partner/:id')
  @ApiOperation({ summary: 'Get a specific partner by ID' })
  @ApiParam({ name: 'id', description: 'Partner ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Partner retrieved successfully',
    schema: {
      example: {
        _id: '507f1f77bcf86cd799439011',
        partner_id: 'partner_1234567890abcdef',
        name: 'FitKart',
        logo_url: '/logos/fitkart.png',
        contact_email: 'support@fitkart.com',
        offer_url: 'https://fitkart.com/docty-offers',
        redemption_api: 'https://fitkart.com/api/redeem',
        status: 'active',
        created_at: '2025-01-17T10:00:00.000Z',
        updated_at: '2025-01-17T10:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Partner not found' })
  async findOnePartner(@Param('id') id: string) {
    return await this.scratchCardService.findOnePartner(id);
  }

  @Patch('partner/:id')
  @ApiOperation({ summary: 'Update a partner' })
  @ApiParam({ name: 'id', description: 'Partner ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Partner updated successfully'
  })
  @ApiResponse({ status: 404, description: 'Partner not found' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input data' })
  async updatePartner(@Param('id') id: string, @Body() updatePartnerMasterDto: UpdatePartnerMasterDto) {
    return await this.scratchCardService.updatePartner(id, updatePartnerMasterDto);
  }

  @Delete('partner/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a partner' })
  @ApiParam({ name: 'id', description: 'Partner ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Partner deleted successfully',
    schema: {
      example: {
        message: 'Partner deleted successfully'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Partner not found' })
  async removePartner(@Param('id') id: string) {
    return await this.scratchCardService.removePartner(id);
  }
}
