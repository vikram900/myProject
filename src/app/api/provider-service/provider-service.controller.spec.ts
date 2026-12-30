import { Test, TestingModule } from '@nestjs/testing';
import { ProviderServiceController } from './provider-service.controller';

describe('ProviderServiceController', () => {
  let controller: ProviderServiceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProviderServiceController],
    }).compile();

    controller = module.get<ProviderServiceController>(ProviderServiceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
