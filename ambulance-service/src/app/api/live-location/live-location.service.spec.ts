import { Test, TestingModule } from '@nestjs/testing';
import { LiveLocationService } from './live-location.service';

describe('LiveLocationService', () => {
  let service: LiveLocationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LiveLocationService],
    }).compile();

    service = module.get<LiveLocationService>(LiveLocationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
