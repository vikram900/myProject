import { Test, TestingModule } from '@nestjs/testing';
import { AppKeyController } from './app-key.controller';

describe('AppKeyController', () => {
  let controller: AppKeyController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppKeyController],
    }).compile();

    controller = module.get<AppKeyController>(AppKeyController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
