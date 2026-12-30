import { Test, TestingModule } from '@nestjs/testing';
import { AmbulancePriceService } from './ambulance-price.service';

describe('AmbulancePriceService', () => {
  let service: AmbulancePriceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AmbulancePriceService],
    }).compile();

    service = module.get<AmbulancePriceService>(AmbulancePriceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
