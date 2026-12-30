import { Test, TestingModule } from '@nestjs/testing';
import { ConsultationEmotionService } from './consultation-emotion.service';

describe('ConsultationEmotionService', () => {
  let service: ConsultationEmotionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConsultationEmotionService],
    }).compile();

    service = module.get<ConsultationEmotionService>(ConsultationEmotionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
