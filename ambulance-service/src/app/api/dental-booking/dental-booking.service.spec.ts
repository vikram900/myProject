import { Test, TestingModule } from '@nestjs/testing';
import { DentalBookingService } from './dental-booking.service';

describe('DentalBookingService', () => {
  let service: DentalBookingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DentalBookingService],
    }).compile();

    service = module.get<DentalBookingService>(DentalBookingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
