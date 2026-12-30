import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VendorManagementController } from './vendor-management.controller';
import { VendorManagementService } from './vendor-management.service';
import { Vendor, VendorSchema } from 'src/app/schema/vendor.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Vendor.name, schema: VendorSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
  ],
  controllers: [VendorManagementController],
  providers: [VendorManagementService],
  exports: [VendorManagementService],
})
export class VendorManagementModule {}

