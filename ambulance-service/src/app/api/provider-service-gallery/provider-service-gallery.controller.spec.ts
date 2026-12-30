import { Test, TestingModule } from '@nestjs/testing';
import { ProviderServiceGalleryController } from './provider-service-gallery.controller';

describe('ProviderServiceGalleryController', () => {
  let controller: ProviderServiceGalleryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProviderServiceGalleryController],
    }).compile();

    controller = module.get<ProviderServiceGalleryController>(ProviderServiceGalleryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
