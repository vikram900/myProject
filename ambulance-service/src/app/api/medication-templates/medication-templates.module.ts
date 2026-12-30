import { Module } from '@nestjs/common';
import { MedicationTemplatesController } from './medication-templates.controller';
import { MedicationTemplatesService } from './medication-templates.service';
import { MongooseModule } from '@nestjs/mongoose';
import { TemplateCategory, TemplateCategorySchema } from 'src/app/schema';
import { MedicationTemplate, MedicationTemplateSchema,MedicationTemplateRequest,MedicationTemplateRequestSchema,MedicationTemplateHistory,MedicationTemplateHistorySchema ,MedicationTemplateMappingSchema,MedicationTemplateMapping} from 'src/app/schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TemplateCategory.name, schema: TemplateCategorySchema },
      { name: MedicationTemplate.name, schema: MedicationTemplateSchema },
      { name: MedicationTemplateRequest.name, schema: MedicationTemplateRequestSchema },
      { name: MedicationTemplateHistory.name, schema: MedicationTemplateHistorySchema },
      { name: MedicationTemplateMapping.name, schema: MedicationTemplateMappingSchema },
    ]),
  ],
  controllers: [MedicationTemplatesController],
  providers: [MedicationTemplatesService]
})
export class MedicationTemplatesModule {}
