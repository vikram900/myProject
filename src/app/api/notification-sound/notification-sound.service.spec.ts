import { Test, TestingModule } from '@nestjs/testing';
import { NotificationSoundService } from './notification-sound.service';
import { getModelToken } from '@nestjs/mongoose';
import { FileUploadService } from 'libs/common/src/file-upload/file-upload.service';

describe('NotificationSoundService - Dynamic URL Parsing', () => {
  let service: NotificationSoundService;
  let fileUploadService: FileUploadService;

  const mockNotificationSoundModel = {
    find: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  };

  const mockFileUploadService = {
    generatePublicUrl: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationSoundService,
        {
          provide: getModelToken('NotificationSound'),
          useValue: mockNotificationSoundModel,
        },
        {
          provide: FileUploadService,
          useValue: mockFileUploadService,
        },
      ],
    }).compile();

    service = module.get<NotificationSoundService>(NotificationSoundService);
    fileUploadService = module.get<FileUploadService>(FileUploadService);
  });

  it('should generate dynamic URLs for video call notifications', async () => {
    // Mock data
    const mockSounds = [
      {
        toObject: () => ({
          soundId: 'sound1',
          name: 'Video Call Sound',
          soundUrl: 'https://example.com/sound1.mp3',
          notificationType: 'videocall',
        }),
      },
    ];

    const mockPreassignedUrl = 'https://s3.amazonaws.com/bucket/sound1.mp3?expires=1234567890';

    mockNotificationSoundModel.exec.mockResolvedValue(mockSounds);
    mockFileUploadService.generatePublicUrl.mockResolvedValue(mockPreassignedUrl);

    // Test parameters for video call
    const dynamicParams = {
      channelId: 'channel_123',
      participantName: 'John Doe',
      organizerName: 'Dr. Smith',
      consultationId: 'consultation_456',
      callType: 'one-to-one',
      videoEnabled: true,
      audioEnabled: true,
    };

    const result = await service.getByNotificationType('videocall', dynamicParams);

    expect(result).toHaveLength(1);
    expect(result[0].preassignedUrl).toContain('channelId=channel_123');
    expect(result[0].preassignedUrl).toContain('participantName=John%20Doe');
    expect(result[0].preassignedUrl).toContain('organizerName=Dr.%20Smith');
    expect(result[0].preassignedUrl).toContain('consultationId=consultation_456');
    expect(result[0].preassignedUrl).toContain('callType=one-to-one');
    expect(result[0].preassignedUrl).toContain('video=1');
    expect(result[0].preassignedUrl).toContain('audio=1');
    expect(result[0].preassignedUrl).toContain('timestamp=');
  });

  it('should return original URL for non-video call notifications', async () => {
    const mockSounds = [
      {
        toObject: () => ({
          soundId: 'sound1',
          name: 'General Sound',
          soundUrl: 'https://example.com/sound1.mp3',
          notificationType: 'general',
        }),
      },
    ];

    const mockPreassignedUrl = 'https://s3.amazonaws.com/bucket/sound1.mp3';

    mockNotificationSoundModel.exec.mockResolvedValue(mockSounds);
    mockFileUploadService.generatePublicUrl.mockResolvedValue(mockPreassignedUrl);

    const result = await service.getByNotificationType('general');

    expect(result).toHaveLength(1);
    expect(result[0].preassignedUrl).toBe(mockPreassignedUrl);
    expect(result[0].preassignedUrl).not.toContain('channelId');
  });

  it('should handle URL parsing errors gracefully', async () => {
    const mockSounds = [
      {
        toObject: () => ({
          soundId: 'sound1',
          name: 'Video Call Sound',
          soundUrl: 'invalid-url',
          notificationType: 'videocall',
        }),
      },
    ];

    const mockPreassignedUrl = 'invalid-url';

    mockNotificationSoundModel.exec.mockResolvedValue(mockSounds);
    mockFileUploadService.generatePublicUrl.mockResolvedValue(mockPreassignedUrl);

    const dynamicParams = {
      channelId: 'channel_123',
      participantName: 'John Doe',
    };

    const result = await service.getByNotificationType('videocall', dynamicParams);

    expect(result).toHaveLength(1);
    // Should return original URL when parsing fails
    expect(result[0].preassignedUrl).toBe(mockPreassignedUrl);
  });
});
