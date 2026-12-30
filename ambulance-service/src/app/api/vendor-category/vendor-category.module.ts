import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VendorCategoryController } from './vendor-category.controller';
import { VendorCategoryService } from './vendor-category.service';
import { VendorCategory, VendorCategoryTypeSchema } from 'src/app/schema/vendor-category.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VendorCategory.name, schema: VendorCategoryTypeSchema },
    ]),
  ],
  controllers: [VendorCategoryController],
  providers: [VendorCategoryService],
  exports: [VendorCategoryService],
})
export class VendorCategoryModule {}

