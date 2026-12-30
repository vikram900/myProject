import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VendorInvoiceController } from './vendor-invoice.controller';
import { VendorInvoiceService } from './vendor-invoice.service';
import { VendorInvoice, VendorInvoiceSchema } from 'src/app/schema/vendor-invoice.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VendorInvoice.name, schema: VendorInvoiceSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
  ],
  controllers: [VendorInvoiceController],
  providers: [VendorInvoiceService],
  exports: [VendorInvoiceService],
})
export class VendorInvoiceModule {}

