import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MembershipPlans, membershipPlansSchema } from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';
import { MembershipPlansController } from './membership-plans.controller';
import { MembershipPlansService } from './membership-plans.service';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: MembershipPlans.name, schema: membershipPlansSchema }]),
        ConfigModule.forRoot()
    ],
    controllers: [MembershipPlansController],
    providers: [MembershipPlansService],
    exports: [MembershipPlansService, MongooseModule]
})
export class MembershipPlansModule {}
