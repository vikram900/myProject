import { Test, TestingModule } from '@nestjs/testing';
import { ConsultationLeadsService } from './consultation-leads.service';

describe('ConsultationLeadsService', () => {
  let service: ConsultationLeadsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConsultationLeadsService],
    }).compile();

    service = module.get<ConsultationLeadsService>(ConsultationLeadsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
