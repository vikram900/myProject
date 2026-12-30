import { Test, TestingModule } from '@nestjs/testing';
import { AmbulanceFeatureService } from './ambulance-feature.service';

describe('AmbulanceFeatureService', () => {
  let service: AmbulanceFeatureService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AmbulanceFeatureService],
    }).compile();

    service = module.get<AmbulanceFeatureService>(AmbulanceFeatureService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
