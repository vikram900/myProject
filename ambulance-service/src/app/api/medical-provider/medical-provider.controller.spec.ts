import { Test, TestingModule } from '@nestjs/testing';
import { MedicalProviderController } from './medical-provider.controller';

describe('MedicalProviderController', () => {
  let controller: MedicalProviderController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MedicalProviderController],
    }).compile();

    controller = module.get<MedicalProviderController>(MedicalProviderController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
