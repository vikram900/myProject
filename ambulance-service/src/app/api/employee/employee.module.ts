import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EmployeeController } from './employee.controller';
import { EmployeeDashboardController } from './employee-dashboard.controller';
import { EmployeeService } from './employee.service';
import { Employee, EmployeeSchema } from 'src/app/schema/employee.schema';
import { EmployeeDocument, EmployeeDocumentSchema } from 'src/app/schema/employee-document.schema';
import { EmployeeEducation, EmployeeEducationSchema } from 'src/app/schema/employee-education.schema';
import { EmployeeExperience, EmployeeExperienceSchema } from 'src/app/schema/employee-experience.schema';
import { EmployeeEmploymentDetails, EmployeeEmploymentDetailsSchema } from 'src/app/schema/employee-employment-details.schema';
import { EmployeeContract, EmployeeContractSchema } from 'src/app/schema/employee-contract.schema';
import { EmployeeBankDetails, EmployeeBankDetailsSchema } from 'src/app/schema/employee-bank-details.schema';
import { FileUploadService } from '@app/common';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Employee.name, schema: EmployeeSchema },
      { name: EmployeeDocument.name, schema: EmployeeDocumentSchema },
      { name: EmployeeEducation.name, schema: EmployeeEducationSchema },
      { name: EmployeeExperience.name, schema: EmployeeExperienceSchema },
      { name: EmployeeEmploymentDetails.name, schema: EmployeeEmploymentDetailsSchema },
      { name: EmployeeBankDetails.name, schema: EmployeeBankDetailsSchema },
      { name: EmployeeContract.name, schema: EmployeeContractSchema },
    ]),
  ],
  controllers: [EmployeeController, EmployeeDashboardController],
  providers: [EmployeeService, FileUploadService],
  exports: [EmployeeService],
})
export class EmployeeModule {}
