import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PharmacyOrderController } from './pharmacy-order.controller';
import { PharmacyOrderService } from './pharmacy-order.service';
import { PharmacyOrder, PharmacyOrderSchema } from 'src/app/schema/pharmacy-order.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PharmacyOrder.name, schema: PharmacyOrderSchema },
    ]),
  ],
  controllers: [PharmacyOrderController],
  providers: [PharmacyOrderService],
  exports: [PharmacyOrderService],
})
export class PharmacyOrderModule {}
