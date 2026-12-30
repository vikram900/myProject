import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DeliveryOrdersService } from './delivery-orders.service';
import { DeliveryOrdersController } from './delivery-orders.controller';
import { DeliveryOrdersFinancialDashboardService } from './delivery-orders-financial-dashboard.service';
import { DeliveryOrdersFinancialDashboardController } from './delivery-orders-financial-dashboard.controller';
import {OrderSchema,Order, RiderResponse, RiderResponseSchema, USER, UserSchemas} from 'src/app/schema'
import { LiveLocationModule } from '../live-location/live-location.module';
import { PharmacyService } from 'src/app/services/pharmacy/pharmacy.service';
import { TwilioModule } from 'src/app/services/twilio/twilio.module';
import { WalletModule } from '../wallet/wallet.module';
import { WalletHistoryModule } from '../wallet-history/wallet-history.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Order', schema: OrderSchema },
      { name: RiderResponse.name, schema: RiderResponseSchema },
      { name: USER.name, schema: UserSchemas }
    ]),
    LiveLocationModule,
    TwilioModule,
    WalletModule,
    WalletHistoryModule
  ],
  providers: [DeliveryOrdersService, PharmacyService, DeliveryOrdersFinancialDashboardService],
  controllers: [DeliveryOrdersController, DeliveryOrdersFinancialDashboardController],
  exports: [DeliveryOrdersService]
})

export class DeliveryOrdersModule {}
