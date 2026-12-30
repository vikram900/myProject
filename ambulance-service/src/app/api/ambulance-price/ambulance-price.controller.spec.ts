import { Test, TestingModule } from '@nestjs/testing';
import { AmbulancePriceController } from './ambulance-price.controller';

describe('AmbulancePriceController', () => {
  let controller: AmbulancePriceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AmbulancePriceController],
    }).compile();

    controller = module.get<AmbulancePriceController>(AmbulancePriceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
