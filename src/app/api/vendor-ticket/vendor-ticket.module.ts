import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VendorTicketController } from './vendor-ticket.controller';
import { VendorTicketService } from './vendor-ticket.service';
import { VendorTicket, VendorTicketSchema } from 'src/app/schema/vendor-ticket.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VendorTicket.name, schema: VendorTicketSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
  ],
  controllers: [VendorTicketController],
  providers: [VendorTicketService],
  exports: [VendorTicketService],
})
export class VendorTicketModule {}

