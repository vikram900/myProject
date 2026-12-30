import { Test, TestingModule } from '@nestjs/testing';
import { BillingUnitService } from './billing-unit.service';

describe('BillingUnitService', () => {
  let service: BillingUnitService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BillingUnitService],
    }).compile();

    service = module.get<BillingUnitService>(BillingUnitService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
