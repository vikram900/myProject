import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Employee, EmployeeSchema } from 'src/app/schema/employee.schema';
import { EmployeePerformanceReview, EmployeePerformanceReviewSchema } from 'src/app/schema/employee-performance-review.schema';
import { PerformanceMetricMaster, PerformanceMetricMasterSchema } from 'src/app/schema/performance-metric-master.schema';
import { PerformanceReviewController } from './performance-review.controller';
import { PerformanceReviewService } from './performance-review.service';
import { PerformanceMetricMasterController } from './performance-metric-master.controller';
import { PerformanceMetricMasterService } from './performance-metric-master.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Employee.name, schema: EmployeeSchema },
      { name: EmployeePerformanceReview.name, schema: EmployeePerformanceReviewSchema },
      { name: PerformanceMetricMaster.name, schema: PerformanceMetricMasterSchema },
    ]),
  ],
  controllers: [PerformanceReviewController, PerformanceMetricMasterController],
  providers: [PerformanceReviewService, PerformanceMetricMasterService],
  exports: [PerformanceReviewService, PerformanceMetricMasterService],
})
export class PerformanceModule {}
