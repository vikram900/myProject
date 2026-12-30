import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MembershipSubscriptions, membershipSubscriptionsSchema } from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';
import { MembershipSubscriptionsController } from './membership-subscriptions.controller';
import { MembershipSubscriptionsService } from './membership-subscriptions.service';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: MembershipSubscriptions.name, schema: membershipSubscriptionsSchema }]),
        ConfigModule.forRoot()
    ],
    controllers: [MembershipSubscriptionsController],
    providers: [MembershipSubscriptionsService],
    exports: [MembershipSubscriptionsService, MongooseModule]
})
export class MembershipSubscriptionsModule {}
