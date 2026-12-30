import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EmployeeRoleController } from './employee-role.controller';
import { EmployeeRoleService } from './employee-role.service';
import { EmployeeRole, EmployeeRoleSchema } from 'src/app/schema/employee-role.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: EmployeeRole.name, schema: EmployeeRoleSchema },
    ]),
  ],
  controllers: [EmployeeRoleController],
  providers: [EmployeeRoleService],
  exports: [EmployeeRoleService],
})
export class EmployeeRoleModule {}
