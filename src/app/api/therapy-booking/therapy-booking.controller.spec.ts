import { Test, TestingModule } from '@nestjs/testing';
import { TherapyBookingController } from './therapy-booking.controller';

describe('TherapyBookingController', () => {
  let controller: TherapyBookingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TherapyBookingController],
    }).compile();

    controller = module.get<TherapyBookingController>(TherapyBookingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
