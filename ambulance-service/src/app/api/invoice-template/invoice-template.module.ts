import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InvoiceTemplateService } from './invoice-template.service';
import { InvoiceTemplateController } from './invoice-template.controller';
import { InvoiceTemplate, InvoiceTemplateSchema } from 'src/app/schema/invoicetemplate.schema';
import { BookingModule } from '../booking/booking.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: InvoiceTemplate.name, schema: InvoiceTemplateSchema },
    ]),
    BookingModule,
  ],
  providers: [InvoiceTemplateService],
  controllers: [InvoiceTemplateController],
  exports: [InvoiceTemplateService],
})
export class InvoiceTemplateModule {}
