import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScratchCardController } from './scratch-card.controller';
import { ScratchCardService } from './scratch-card.service';
import { ScratchCard, ScratchCardSchema } from '../../schema/scratch-card.schema';
import { ActivityMaster, ActivityMasterSchema } from '../../schema/activity-master.schema';
import { PartnerMaster, PartnerMasterSchema } from '../../schema/partner-master.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ScratchCard.name, schema: ScratchCardSchema },
      { name: ActivityMaster.name, schema: ActivityMasterSchema },
      { name: PartnerMaster.name, schema: PartnerMasterSchema }
    ])
  ],
  controllers: [ScratchCardController],
  providers: [ScratchCardService],
  exports: [ScratchCardService]
})
export class ScratchCardModule {}
