import { Test, TestingModule } from '@nestjs/testing';
import { MedicationTemplatesService } from './medication-templates.service';

describe('MedicationTemplatesService', () => {
  let service: MedicationTemplatesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MedicationTemplatesService],
    }).compile();

    service = module.get<MedicationTemplatesService>(MedicationTemplatesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
