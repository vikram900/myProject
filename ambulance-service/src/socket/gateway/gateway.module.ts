import { Module } from '@nestjs/common';
import { GatewayService } from './gateway.service';
import { FamilymemberService } from 'src/app/services/familymember/familymember.service';
import { LiveLocationModule } from 'src/app/api/live-location/live-location.module';
import { BookingModule } from 'src/app/api/booking/booking.module';
import { DeliveryOrdersModule } from 'src/app/api/delivery-orders/delivery-orders.module';
@Module({
    providers:[FamilymemberService,GatewayService],
    imports:[LiveLocationModule,BookingModule,DeliveryOrdersModule]
})
export class GatewayModule {}
