import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { Attendance, AttendanceSchema } from 'src/app/schema/attendance.schema';
import { EmployeeEmploymentDetails, EmployeeEmploymentDetailsSchema } from 'src/app/schema/employee-employment-details.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Attendance.name, schema: AttendanceSchema },
      { name: EmployeeEmploymentDetails.name, schema: EmployeeEmploymentDetailsSchema },
    ]),
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
