import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PostNotificationService } from './post-notification.service';
import { FirebaseService } from '../firebase/firebase.service';
import { FcmToken, fcmTokenSchema } from 'src/app/schema/fcmtoken.schema';
import { USER, UserSchemas } from 'src/app/schema/user.schema';
import { Driver, DriverSchema } from 'src/app/schema/driver.schema';
import { Operator, operatorSchema } from 'src/app/schema/operator.schema';
import { DoctyPatient, DoctyPatientSchema } from 'src/app/schema/docty-patient.schema';
import { DoctyDoctor, DoctyDoctorSchema } from 'src/app/schema/docty-doctor.schema';
import { Organization, OrganizationSchema } from 'src/app/schema/organization.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: FcmToken.name, schema: fcmTokenSchema },
      { name: USER.name, schema: UserSchemas },
      { name: Driver.name, schema: DriverSchema },
      { name: Operator.name, schema: operatorSchema },
      { name: DoctyPatient.name, schema: DoctyPatientSchema },
      { name: DoctyDoctor.name, schema: DoctyDoctorSchema },
      { name: Organization.name, schema: OrganizationSchema },
    ]),
  ],
  providers: [PostNotificationService, FirebaseService],
  exports: [PostNotificationService],
})
export class PostNotificationModule {}
