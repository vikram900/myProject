import { Module } from '@nestjs/common';
import { MedicalProviderService } from './medical-provider.service';
import { MedicalProviderController } from './medical-provider.controller';
import { MedicalProviderTypes,MedicalProviderTypesSchema ,MedicalProvider,MedicalProviderSchema, Login, loginSchema, USER, UserSchemas} from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';
import { FileUploadService } from '@app/common';

@Module({
  imports: [MongooseModule.forFeature([
    { name: MedicalProviderTypes.name, schema: MedicalProviderTypesSchema },
    {name:MedicalProvider.name,schema:MedicalProviderSchema},
    {name: Login.name, schema: loginSchema},
    {name: USER.name, schema: UserSchemas}
  ])],
  providers: [MedicalProviderService,FileUploadService],
  controllers: [MedicalProviderController],
  exports:[MedicalProviderService]
})
export class MedicalProviderModule {}
