import { Test, TestingModule } from '@nestjs/testing';
import { AmbulanceTypeService } from './ambulance-type.service';

describe('AmbulanceTypeService', () => {
  let service: AmbulanceTypeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AmbulanceTypeService],
    }).compile();

    service = module.get<AmbulanceTypeService>(AmbulanceTypeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
