import { Test, TestingModule } from '@nestjs/testing';
import { ProviderServiceGalleryService } from './provider-service-gallery.service';

describe('ProviderServiceGalleryService', () => {
  let service: ProviderServiceGalleryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProviderServiceGalleryService],
    }).compile();

    service = module.get<ProviderServiceGalleryService>(ProviderServiceGalleryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
