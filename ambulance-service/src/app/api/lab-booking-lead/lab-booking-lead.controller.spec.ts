import { Test, TestingModule } from '@nestjs/testing';
import { LabBookingLeadController } from './lab-booking-lead.controller';

describe('LabBookingLeadController', () => {
  let controller: LabBookingLeadController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LabBookingLeadController],
    }).compile();

    controller = module.get<LabBookingLeadController>(LabBookingLeadController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
