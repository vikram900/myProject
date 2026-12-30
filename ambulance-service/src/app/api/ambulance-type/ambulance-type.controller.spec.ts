import { Test, TestingModule } from '@nestjs/testing';
import { AmbulanceTypeController } from './ambulance-type.controller';

describe('AmbulanceTypeController', () => {
  let controller: AmbulanceTypeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AmbulanceTypeController],
    }).compile();

    controller = module.get<AmbulanceTypeController>(AmbulanceTypeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
