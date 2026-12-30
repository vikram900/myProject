import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { NotificationSound, NotificationSoundDocument } from 'src/app/schema/notification-sound.schema';
import { CreateNotificationSoundDto, UpdateNotificationSoundDto, QueryNotificationSoundDto } from './dto';
import { FileUploadService } from 'libs/common/src/file-upload/file-upload.service';
import { v4 as uuidv4 } from 'uuid';

// Extended type that includes the preassignedUrl
export interface NotificationSoundWithUrl extends NotificationSound {
  preassignedUrl: string;
}

@Injectable()
export class NotificationSoundService {
  constructor(
    @InjectModel(NotificationSound.name)
    private readonly notificationSoundModel: Model<NotificationSoundDocument>,
    private readonly fileUploadService: FileUploadService,
  ) {}

  async create(
    createDto: CreateNotificationSoundDto,
    soundFile: Express.Multer.File,
  ): Promise<NotificationSound> {
    try {
      // Validate file
      if (!soundFile) {
        throw new BadRequestException('Sound file is required');
      }

      // Validate file type
      const allowedMimeTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/ogg', 'audio/m4a'];
      if (!allowedMimeTypes.includes(soundFile.mimetype)) {
        throw new BadRequestException('Invalid file type. Only audio files are allowed');
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (soundFile.size > maxSize) {
        throw new BadRequestException('File size too large. Maximum size is 10MB');
      }

      // Upload file to S3
      const soundUrl = await this.fileUploadService.uploadFile(soundFile);


      // Create notification sound
      const notificationSound = new this.notificationSoundModel({
        soundId: uuidv4(),
        name: createDto.name,
        notificationType: createDto.notificationType,
        soundUrl,
        fileName: soundFile.originalname,
        fileSize: soundFile.size,
        mimeType: soundFile.mimetype,
        isDeleted: false,
      });

      return await notificationSound.save();
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof ConflictException) {
        throw error;
      }
      throw new Error(`Failed to create notification sound: ${error.message}`);
    }
  }

  async findAll(query: QueryNotificationSoundDto): Promise<{
    data: NotificationSound[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const { page = 1, limit = 10, notificationType, search, isActive } = query;
      const skip = (page - 1) * limit;

      // Build filter
      const filter: any = { isDeleted: false };

      if (notificationType) {
        filter.notificationType = notificationType;
      }

      if (isActive !== undefined) {
        filter.isActive = isActive;
      }


      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
        ];
      }

      // Execute query
      const [data, total] = await Promise.all([
        this.notificationSoundModel
          .find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .exec(),
        this.notificationSoundModel.countDocuments(filter),
      ]);

      // Add preassigned URL to each sound
      const dataWithPreassignedUrl = await Promise.all(
        data.map(async (sound) => {
          const preassignedUrl = await this.fileUploadService.generatePublicUrl(sound.soundUrl);
          return {
            ...sound.toObject(),
            preassignedUrl
          };
        })
      );

      return {
        data: dataWithPreassignedUrl,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      throw new Error(`Failed to fetch notification sounds: ${error.message}`);
    }
  }

  async findOne(soundId: string): Promise<NotificationSound> {
    try {
      const notificationSound = await this.notificationSoundModel
        .findOne({ soundId, isDeleted: false })
        .exec();

      if (!notificationSound) {
        throw new NotFoundException(`Notification sound with ID ${soundId} not found`);
      }

      // Add preassigned URL
      const preassignedUrl = await this.fileUploadService.generatePublicUrl(notificationSound.soundUrl);
      const soundWithPreassignedUrl = {
        ...notificationSound.toObject(),
        preassignedUrl
      };

      return soundWithPreassignedUrl;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to fetch notification sound: ${error.message}`);
    }
  }

  async update(
    soundId: string,
    updateDto: UpdateNotificationSoundDto,
    soundFile?: Express.Multer.File,
  ): Promise<NotificationSound> {
    try {
      const existingSound = await this.notificationSoundModel
        .findOne({ soundId, isDeleted: false })
        .exec();

      if (!existingSound) {
        throw new NotFoundException(`Notification sound with ID ${soundId} not found`);
      }


      let soundUrl = existingSound.soundUrl;
      let fileName = existingSound.fileName;
      let fileSize = existingSound.fileSize;
      let mimeType = existingSound.mimeType;

      // Handle file upload if provided
      if (soundFile) {
        // Validate file type
        const allowedMimeTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3', 'audio/ogg', 'audio/m4a'];
        if (!allowedMimeTypes.includes(soundFile.mimetype)) {
          throw new BadRequestException('Invalid file type. Only audio files are allowed');
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (soundFile.size > maxSize) {
          throw new BadRequestException('File size too large. Maximum size is 10MB');
        }

        // Upload new file to S3
        soundUrl = await this.fileUploadService.uploadFile(soundFile);
        fileName = soundFile.originalname;
        fileSize = soundFile.size;
        mimeType = soundFile.mimetype;
      }

      // Update the notification sound
      const updatedSound = await this.notificationSoundModel
        .findOneAndUpdate(
          { soundId, isDeleted: false },
          {
            ...updateDto,
            soundUrl,
            fileName,
            fileSize,
            mimeType,
          },
          { new: true },
        )
        .exec();

      return updatedSound;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException || error instanceof ConflictException) {
        throw error;
      }
      throw new Error(`Failed to update notification sound: ${error.message}`);
    }
  }

  async remove(soundId: string): Promise<{ message: string }> {
    try {
      const notificationSound = await this.notificationSoundModel
        .findOne({ soundId, isDeleted: false })
        .exec();

      if (!notificationSound) {
        throw new NotFoundException(`Notification sound with ID ${soundId} not found`);
      }

      // Soft delete
      await this.notificationSoundModel
        .findOneAndUpdate(
          { soundId, isDeleted: false },
          {
            isDeleted: true,
          },
        )
        .exec();

      return { message: 'Notification sound deleted successfully' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to delete notification sound: ${error.message}`);
    }
  }

  async getByNotificationType(notificationType: string) {
    try {
      const sounds = await this.notificationSoundModel
        .find({
          notificationType,
          isActive: true,
          isDeleted: false,
        })
        .sort({ createdAt: -1 })
        .exec();

      // Add preassigned URL to each sound
      return await Promise.all(
        sounds.map(async (sound) => {
          const preassignedUrl = await this.fileUploadService.generatePublicUrl(sound.soundUrl);
          
          return {
            ...sound.toObject(),
            preassignedUrl: preassignedUrl
          };
        })
      );
    } catch (error) {
      throw new Error(`Failed to fetch notification sounds by type: ${error.message}`);
    }
  }

  private generateDynamicVideoCallUrl(baseUrl: string, dynamicParams: any): string {
    try {
      const url = new URL(baseUrl);
      
      // Add dynamic parameters to the URL
      if (dynamicParams.channelId) {
        url.searchParams.set('channelId', dynamicParams.channelId);
      }
      if (dynamicParams.participantName) {
        url.searchParams.set('participantName', dynamicParams.participantName);
      }
      if (dynamicParams.organizerName) {
        url.searchParams.set('organizerName', dynamicParams.organizerName);
      }
      if (dynamicParams.callType) {
        url.searchParams.set('callType', dynamicParams.callType);
      }
      if (dynamicParams.consultationId) {
        url.searchParams.set('consultationId', dynamicParams.consultationId);
      }
      if (dynamicParams.videoEnabled !== undefined) {
        url.searchParams.set('videoEnabled', dynamicParams.videoEnabled.toString());
      }
      if (dynamicParams.audioEnabled !== undefined) {
        url.searchParams.set('audioEnabled', dynamicParams.audioEnabled.toString());
      }
      
      return url.toString();
    } catch (error) {
      // If URL parsing fails, return the original URL
      console.warn('Failed to parse URL for dynamic parameters:', error);
      return baseUrl;
    }
  }

}
