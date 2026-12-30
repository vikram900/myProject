import { Test, TestingModule } from '@nestjs/testing';
import { NotificationServicesService } from './notification.service';

describe('NotificationServicesService', () => {
  let service: NotificationServicesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationServicesService],
    }).compile();

    service = module.get<NotificationServicesService>(
      NotificationServicesService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
