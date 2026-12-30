import { Test, TestingModule } from '@nestjs/testing';
import { MasterkeyService } from './masterkey.service';

describe('MasterkeyService', () => {
  let service: MasterkeyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MasterkeyService],
    }).compile();

    service = module.get<MasterkeyService>(MasterkeyService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
