import { Test, TestingModule } from '@nestjs/testing';
import { LabBookingLeadService } from './lab-booking-lead.service';

describe('LabBookingLeadService', () => {
  let service: LabBookingLeadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LabBookingLeadService],
    }).compile();

    service = module.get<LabBookingLeadService>(LabBookingLeadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
