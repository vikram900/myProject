import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { NotificationSoundService } from './notification-sound.service';
import { CreateNotificationSoundDto, UpdateNotificationSoundDto, QueryNotificationSoundDto, VideoCallParamsDto } from './dto';

@ApiTags('Notification Sound')
@Controller('notification-sound')
export class NotificationSoundController {
  constructor(private readonly notificationSoundService: NotificationSoundService) {}

  @Post()
  @UseInterceptors(FileInterceptor('soundFile'))
  @ApiOperation({ summary: 'Create a new notification sound' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Default Booking Sound' },
        notificationType: { 
          type: 'string', 
          enum: ['booking', 'emergency', 'reminder', 'payment', 'general', 'ambulance', 'appointment', 'delivery', 'videocall'],
          example: 'booking' 
        },
        isActive: { type: 'boolean', example: true },
        soundFile: {
          type: 'string',
          format: 'binary',
          description: 'Audio file (MP3, WAV, OGG, M4A) - Max 10MB'
        }
      },
      required: ['name', 'notificationType', 'soundFile']
    }
  })
  @ApiResponse({ status: 201, description: 'Notification sound created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input or file' })
  @ApiResponse({ status: 409, description: 'Conflict - Default sound already exists for this type' })
  async create(
    @Body() createDto: CreateNotificationSoundDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({ fileType: /audio\/(mpeg|wav|mp3|ogg|m4a)/ }),
        ],
        fileIsRequired: true,
      }),
    )
    soundFile: Express.Multer.File,
  ) {
    return await this.notificationSoundService.create(createDto, soundFile);
  }

  @Get()
  @ApiOperation({ summary: 'Get all notification sounds with pagination and filtering' })
  @ApiResponse({ status: 200, description: 'Notification sounds retrieved successfully' })
  async findAll(@Query() query: QueryNotificationSoundDto) {
    return await this.notificationSoundService.findAll(query);
  }

  @Get('by-type/:notificationType')
  @ApiOperation({ summary: 'Get notification sounds by type' })
  @ApiResponse({ status: 200, description: 'Notification sounds retrieved successfully' })
  @ApiResponse({ status: 404, description: 'No sounds found for this notification type' })
  async getByNotificationType(
    @Param('notificationType') notificationType: string,
  ) {
    const data = await this.notificationSoundService.getByNotificationType(notificationType);
    return data;
  }
  

  @Get(':soundId')
  @ApiOperation({ summary: 'Get a specific notification sound' })
  @ApiResponse({ status: 200, description: 'Notification sound retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Notification sound not found' })
  async findOne(@Param('soundId') soundId: string) {
    return await this.notificationSoundService.findOne(soundId);
  }

  @Patch(':soundId')
  @UseInterceptors(FileInterceptor('soundFile'))
  @ApiOperation({ summary: 'Update a notification sound' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Updated Booking Sound' },
        notificationType: { 
          type: 'string', 
          enum: ['booking', 'emergency', 'reminder', 'payment', 'general', 'ambulance', 'appointment', 'delivery', 'videocall']
        },
        isActive: { type: 'boolean', example: true },
        soundFile: {
          type: 'string',
          format: 'binary',
          description: 'Audio file (MP3, WAV, OGG, M4A) - Max 10MB (optional)'
        }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Notification sound updated successfully' })
  @ApiResponse({ status: 404, description: 'Notification sound not found' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input or file' })
  @ApiResponse({ status: 409, description: 'Conflict - Default sound already exists for this type' })
  async update(
    @Param('soundId') soundId: string,
    @Body() updateDto: UpdateNotificationSoundDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
          new FileTypeValidator({ fileType: /audio\/(mpeg|wav|mp3|ogg|m4a)/ }),
        ],
        fileIsRequired: false,
      }),
    )
    soundFile?: Express.Multer.File,
  ) {
    return await this.notificationSoundService.update(soundId, updateDto, soundFile);
  }


  @Delete(':soundId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a notification sound (soft delete)' })
  @ApiResponse({ status: 200, description: 'Notification sound deleted successfully' })
  @ApiResponse({ status: 404, description: 'Notification sound not found' })
  async remove(
    @Param('soundId') soundId: string,
  ) {
    return await this.notificationSoundService.remove(soundId);
  }
}
