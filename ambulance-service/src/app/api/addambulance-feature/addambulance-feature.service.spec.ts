import { Test, TestingModule } from '@nestjs/testing';
import { AddambulanceFeatureService } from './addambulance-feature.service';

describe('AddambulanceFeatureService', () => {
  let service: AddambulanceFeatureService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AddambulanceFeatureService],
    }).compile();

    service = module.get<AddambulanceFeatureService>(AddambulanceFeatureService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
