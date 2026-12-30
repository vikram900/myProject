import { Module } from '@nestjs/common';
import { FaqManagementController } from './faq-management.controller';
import { FaqManagementService } from './faq-management.service';
import { FaqCategory, FaqCategorySchema, Faq, FaqSchema } from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: FaqCategory.name,
        schema: FaqCategorySchema
      },
      {
        name: Faq.name,
        schema: FaqSchema
      }
    ])
  ],
  controllers: [FaqManagementController],
  providers: [FaqManagementService]
})
export class FaqManagementModule {}
