import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { USER, UserSchemas } from 'src/app/schema/user.schema';
import { Login, loginSchema } from 'src/app/schema/login.schema';
import { Organization, OrganizationSchema } from 'src/app/schema/organization.schema';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: USER.name, schema: UserSchemas },
      { name: Login.name, schema: loginSchema },
      { name: Organization.name, schema: OrganizationSchema },
    ]),
  ],
  controllers: [OrganizationController],
  providers: [OrganizationService],
  exports: [OrganizationService],
})
export class OrganizationModule {}
