import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JobPostingController } from './job-posting.controller';
import { JobPostingService } from './job-posting.service';
import {
  JobPosting,
  JobPostingSchema,
} from 'src/app/schema/job-posting.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: JobPosting.name, schema: JobPostingSchema },
    ]),
  ],
  controllers: [JobPostingController],
  providers: [JobPostingService],
  exports: [JobPostingService],
})
export class JobPostingModule {}
