import { Test, TestingModule } from '@nestjs/testing';
import { TherapyBookingService } from './therapy-booking.service';

describe('TherapyBookingService', () => {
  let service: TherapyBookingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TherapyBookingService],
    }).compile();

    service = module.get<TherapyBookingService>(TherapyBookingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
