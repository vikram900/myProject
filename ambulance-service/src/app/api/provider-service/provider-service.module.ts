import { Module } from '@nestjs/common';
import { ProviderServiceService } from './provider-service.service';
import { ProviderServiceController } from './provider-service.controller';
import { ProviderService,ProviderServiceSchema,ProviderServiceGuide,ServiceGuideSchema} from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';
import { FileUploadService } from '@app/common';

@Module({
  imports: [MongooseModule.forFeature([{ name: ProviderService.name, schema: ProviderServiceSchema },{ name : ProviderServiceGuide.name,schema : ServiceGuideSchema},])],
  providers: [ProviderServiceService,FileUploadService],
  controllers: [ProviderServiceController]
})
export class ProviderServiceModule {}
