import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConsultationLeadsService } from './consultation-leads.service';
import { ConsultationLeadsController } from './consultation-leads.controller';
import { ConsultationLead, ConsultationLeadSchema } from './schemas/consultation-lead.schema';
import { USER, UserSchema } from 'src/app/schema';
import { TwilioModule } from 'src/app/services/twilio/twilio.module';
@Module({
  imports: [TwilioModule,
    MongooseModule.forFeature([
      { name: ConsultationLead.name, schema: ConsultationLeadSchema },
      { name: USER.name, schema: UserSchema },
    ]),
  ],
  controllers: [ConsultationLeadsController],
  providers: [ConsultationLeadsService],
  exports: [ConsultationLeadsService],
})
export class ConsultationLeadsModule {}
