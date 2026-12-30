import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RenewalController } from './renewal.controller';
import { RenewalService } from './renewal.service';
import { Renewal, RenewalSchema } from 'src/app/schema/renewal.schema';
import { Counter, CounterSchema } from 'src/app/schema/counter.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Renewal.name, schema: RenewalSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
  ],
  controllers: [RenewalController],
  providers: [RenewalService],
  exports: [RenewalService],
})
export class RenewalModule {}

