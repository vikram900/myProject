import { Test, TestingModule } from '@nestjs/testing';
import { AmbulanceFeatureController } from './ambulance-feature.controller';

describe('AmbulanceFeatureController', () => {
  let controller: AmbulanceFeatureController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AmbulanceFeatureController],
    }).compile();

    controller = module.get<AmbulanceFeatureController>(AmbulanceFeatureController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
