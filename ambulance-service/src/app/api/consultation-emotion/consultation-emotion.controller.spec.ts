import { Test, TestingModule } from '@nestjs/testing';
import { ConsultationEmotionController } from './consultation-emotion.controller';

describe('ConsultationEmotionController', () => {
  let controller: ConsultationEmotionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConsultationEmotionController],
    }).compile();

    controller = module.get<ConsultationEmotionController>(ConsultationEmotionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
