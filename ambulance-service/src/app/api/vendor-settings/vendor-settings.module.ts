import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VendorSettingsController } from './vendor-settings.controller';
import { VendorSettingsService } from './vendor-settings.service';
import { VendorType, VendorTypeSchema } from 'src/app/schema/vendor-type.schema';
import { VendorGstSettings, VendorGstSettingsSchema } from 'src/app/schema/vendor-gst-settings.schema';
import { Vendor, VendorSchema } from 'src/app/schema/vendor.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VendorType.name, schema: VendorTypeSchema },
      { name: VendorGstSettings.name, schema: VendorGstSettingsSchema },
      { name: Vendor.name, schema: VendorSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
  ],
  controllers: [VendorSettingsController],
  providers: [VendorSettingsService],
  exports: [VendorSettingsService],
})
export class VendorSettingsModule {}

