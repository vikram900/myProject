import { Test, TestingModule } from '@nestjs/testing';
import { MedicalProviderService } from './medical-provider.service';

describe('MedicalProviderService', () => {
  let service: MedicalProviderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MedicalProviderService],
    }).compile();

    service = module.get<MedicalProviderService>(MedicalProviderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
