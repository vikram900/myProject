import { Module } from '@nestjs/common';
import { ProviderServiceGalleryController } from './provider-service-gallery.controller';
import { ProviderServiceGalleryService } from './provider-service-gallery.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ProviderServiceGallerySchema,ProviderServiceGallery } from 'src/app/schema';

@Module({
  imports:[MongooseModule.forFeature([{ name: ProviderServiceGallery.name, schema: ProviderServiceGallerySchema }])],
  controllers: [ProviderServiceGalleryController],
  providers: [ProviderServiceGalleryService]
})
export class ProviderServiceGalleryModule {}
