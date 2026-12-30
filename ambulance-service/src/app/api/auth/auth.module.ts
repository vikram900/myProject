import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { DriverModule } from '../driver/driver.module';
import { OperatorModule } from '../operator/operator.module';
import { Driver, DriverSchema, Operator, operatorSchema, Ambulance, ambulanceSchema, USER, UserSchemas, Login, loginSchema, FcmToken, fcmTokenSchema, DoctyPatient, DoctyPatientSchema, DoctyDoctor, DoctyDoctorSchema, ProviderServiceSchema, MedicalProvider, MedicalProviderSchema, Organization, OrganizationSchema } from 'src/app/schema';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { FileUploadService } from '@app/common';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Driver.name, schema: DriverSchema },
            { name: Operator.name, schema: operatorSchema },
            { name: Ambulance.name, schema: ambulanceSchema },
            { name: USER.name, schema: UserSchemas },
            { name: Login.name, schema: loginSchema },
            { name: FcmToken.name, schema: fcmTokenSchema },
            { name: DoctyPatient.name, schema: DoctyPatientSchema },
            { name: DoctyDoctor.name, schema: DoctyDoctorSchema },
            { name: MedicalProvider.name, schema: MedicalProviderSchema },
            { name: Organization.name, schema: OrganizationSchema },
        ]),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: '24h' },
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [AuthController],
    providers: [AuthService, FileUploadService],
    exports: [MongooseModule, AuthService]
})
export class AuthModule {}
