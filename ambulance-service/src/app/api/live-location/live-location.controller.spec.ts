import { Test, TestingModule } from '@nestjs/testing';
import { LiveLocationController } from './live-location.controller';

describe('LiveLocationController', () => {
  let controller: LiveLocationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LiveLocationController],
    }).compile();

    controller = module.get<LiveLocationController>(LiveLocationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
