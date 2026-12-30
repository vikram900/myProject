import { Test, TestingModule } from '@nestjs/testing';
import { MedicationTemplatesController } from './medication-templates.controller';

describe('MedicationTemplatesController', () => {
  let controller: MedicationTemplatesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MedicationTemplatesController],
    }).compile();

    controller = module.get<MedicationTemplatesController>(MedicationTemplatesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
