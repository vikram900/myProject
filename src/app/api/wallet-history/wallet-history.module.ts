import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WalletHistory, WalletHistorySchema } from 'src/app/schema/wallet-history.schema';
import { Order, OrderSchema } from 'src/app/schema/order.schema';
import { Driver, DriverSchema } from 'src/app/schema/driver.schema';
import { WalletHistoryController } from './wallet-history.controller';
import { WalletHistoryService } from './wallet-history.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: WalletHistory.name, schema: WalletHistorySchema },
      { name: 'Order', schema: OrderSchema },
      { name: Driver.name, schema: DriverSchema },
    ]),
  ],
  controllers: [WalletHistoryController],
  providers: [WalletHistoryService],
  exports: [WalletHistoryService],
})
export class WalletHistoryModule {}

