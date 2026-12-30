import { Test, TestingModule } from '@nestjs/testing';
import { AddambulanceFeatureController } from './addambulance-feature.controller';

describe('AddambulanceFeatureController', () => {
  let controller: AddambulanceFeatureController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AddambulanceFeatureController],
    }).compile();

    controller = module.get<AddambulanceFeatureController>(AddambulanceFeatureController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
