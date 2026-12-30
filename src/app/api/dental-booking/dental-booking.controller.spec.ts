import { Test, TestingModule } from '@nestjs/testing';
import { DentalBookingController } from './dental-booking.controller';

describe('DentalBookingController', () => {
  let controller: DentalBookingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DentalBookingController],
    }).compile();

    controller = module.get<DentalBookingController>(DentalBookingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
