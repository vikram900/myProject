import { Test, TestingModule } from '@nestjs/testing';
import { Msg91Service } from './msg91.service';

describe('Msg91Service', () => {
  let service: Msg91Service;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [Msg91Service],
    }).compile();

    service = module.get<Msg91Service>(Msg91Service);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
