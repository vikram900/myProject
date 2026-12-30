import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Department, DepartmentSchema } from 'src/app/schema/department.schema';
import { EmployeeExit, EmployeeExitSchema } from 'src/app/schema/employee-exit.schema';
import {
  EmployeeEmploymentDetails,
  EmployeeEmploymentDetailsSchema,
} from 'src/app/schema/employee-employment-details.schema';
import { EmployeeRole, EmployeeRoleSchema } from 'src/app/schema/employee-role.schema';
import { ExitApproval, ExitApprovalSchema } from 'src/app/schema/exit-approval.schema';
import { ExitClearance, ExitClearanceSchema } from 'src/app/schema/exit-clearance.schema';
import { ExitFNF, ExitFNFSchema } from 'src/app/schema/exit-fnf.schema';
import { ExitInterview, ExitInterviewSchema } from 'src/app/schema/exit-interview.schema';
import { ExitDocuments, ExitDocumentsSchema } from 'src/app/schema/exit-documents.schema';
import {
  ExitActivityLog,
  ExitActivityLogSchema,
} from 'src/app/schema/exit-activity-log.schema';
import { EmployeeExitController } from './employee-exit.controller';
import { EmployeeExitService } from './employee-exit.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: EmployeeExit.name, schema: EmployeeExitSchema },
      { name: ExitApproval.name, schema: ExitApprovalSchema },
      { name: ExitClearance.name, schema: ExitClearanceSchema },
      { name: ExitFNF.name, schema: ExitFNFSchema },
      { name: ExitInterview.name, schema: ExitInterviewSchema },
      { name: ExitDocuments.name, schema: ExitDocumentsSchema },
      { name: ExitActivityLog.name, schema: ExitActivityLogSchema },
      { name: Department.name, schema: DepartmentSchema },
      { name: EmployeeRole.name, schema: EmployeeRoleSchema },
      { name: EmployeeEmploymentDetails.name, schema: EmployeeEmploymentDetailsSchema },
    ]),
  ],
  controllers: [EmployeeExitController],
  providers: [EmployeeExitService],
  exports: [EmployeeExitService],
})
export class EmployeeExitModule {}
