import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Request } from 'express';
import { DriverService } from '../driver/driver.service';
import { Driver, Operator, Ambulance, USER, Login, FcmToken, DoctyPatient, DoctyDoctor, MedicalProvider, Organization } from 'src/app/schema';
import { ConfigService } from '@nestjs/config';
import { LoginDto } from '../operator/dto';
import { comparePassword, generateOtp, hashPassword } from '@app/common';
import { roleType } from 'src/app/schema/user.schema';
import { sendLoginOtp, LoginOtpVerifyDto, SocialLoginDto, ForgotPasswordDto, ResetPasswordDto } from './dto';
import { v4 as uuid } from 'uuid';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';
const generateId=()=> new Types.ObjectId().toString()
@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectModel(Driver.name) private driverModel: Model<Driver>,
    @InjectModel(Operator.name) private operatorModel: Model<Operator>,
    @InjectModel(Ambulance.name) private ambulanceModel: Model<Ambulance>,
    @InjectModel(USER.name) private userModel: Model<USER>,
    @InjectModel(Login.name) private loginModel: Model<Login>,
    @InjectModel(FcmToken.name) private fcmModel: Model<FcmToken>,
    @InjectModel(DoctyPatient.name) private patientModel: Model<DoctyPatient>,
    @InjectModel(DoctyDoctor.name) private doctorModel: Model<DoctyDoctor>,
    @InjectModel(MedicalProvider.name)
    private readonly medicalProvider: Model<MedicalProvider>,
    @InjectModel(Organization.name)
    private readonly organizationModel: Model<Organization>,
    private readonly msg91Service: Msg91Service,
  ) {}

  async unifiedLogin(model: LoginDto) {
    try {
      const {
        emailOrPhone,
        password,
        lastLoginIp,
        lastLoginBrowser,
        lastLoginDevice,
        role,
        fcmToken
      } = model;
      
      // First find the user in USER collection with role
      const user = await this.userModel.findOne({
        $or: [{ email: emailOrPhone }, { phoneNumber: emailOrPhone }],
        role: role
      });

      if (!user) {
        throw new UnauthorizedException('Invalid credentials or role');
      }

      const isPasswordValid = await comparePassword(password, user?.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      // Get user details based on role
      let userDetails;
      if (user.role === roleType.DRIVER) {
        userDetails = await this.driverModel
          .findOne({ userId: user.userId })
          .lean();
      } else if (user.role === roleType.OPERATOR) {
        userDetails = await this.operatorModel
          .findOne({
            userId: user.userId,
          })
          .lean();
      } else if (user.role === roleType.PROVIDER) {
        userDetails = await this.medicalProvider
          .findOne({ userId: user.userId })
          .lean();
      } else if (user.role === roleType.ORGANIZATION) {
        userDetails = await this.organizationModel
          .findOne({ userId: user.userId })
          .lean();
      }

      if (!userDetails) {
        throw new BadRequestException('User details not found');
      }

      // Generate JWT token
      const tokenPayload: any = {
        userId: user.userId,
        email: user.email,
        roleType: user.role,
      };

      // Add operatorId for operators to enable filtering
      if (user.role === roleType.OPERATOR && userDetails.operatorId) {
        tokenPayload.operatorId = userDetails.operatorId;
      }
      // Add organizationId for organizations (HRMS scoping)
      if (user.role === roleType.ORGANIZATION && userDetails.organizationId) {
        tokenPayload.organizationId = userDetails.organizationId;
      }

      const token = await this.jwtService.sign(tokenPayload, {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: '24h',
      });

      await this.loginModel.findOneAndUpdate(
        { userId: user.userId },
        { lastLoginIp, lastLoginBrowser, lastLoginDevice },
      );

    // Save or update FCM token
if (fcmToken) {
  await this.fcmModel.findOneAndUpdate(
    { userId: user.userId },
    { fcmToken },
    { upsert: true, new: true }
  );
} 

let fcmdata = await this.fcmModel.findOne({userId:user.userId});
// console.log(fcmdata,"fcm data is here")

      return {
        ...userDetails,
        isNewUser: false,
        token,
        role,
        fcmToken: fcmToken || null || fcmdata?.fcmToken
      };
    } catch (error) {
      throw error;
    }
  }

  async validateToken(token: string) {
    try {
      const jwtSecret = this.configService.get<string>('JWT_SECRET');
      const data = await this.jwtService.verify(token, { secret: jwtSecret });
      const user = data.userId;
      return data;
    } catch (error) {
      console.error('Token verification error:', error);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  async sendLoginOtp(model: sendLoginOtp) {
    const { phone } = model;

    await this.msg91Service.sendOtp(phone, '');
    return { status: 'ok' };
  }

  async verifyOtp(model: LoginOtpVerifyDto) {
    const { otp, phone, role, fcmToken,driverRoleType } = model;

    const isVerified = await this.msg91Service.verifyOtp(phone, otp);
    if (!isVerified) throw new UnauthorizedException('Invalid OTP');

    let user = await this.userModel.findOne({
      phoneNumber: phone,
      role,
    });

    let isNewUser = false;
    let userDetail = null;

    if (!user) {
      isNewUser = true;
      user = await this.userModel.create({
        userId: generateId(),
        phoneNumber: phone,
        role,
      });

      if (role == roleType.DRIVER) {
        await this.driverModel.create({
          userId: user.userId,
          driverId: generateId(),
          phoneNumber: phone,
          driverType:driverRoleType
        });
      } else if (role == roleType.OPERATOR) {
        await this.operatorModel.create({
          userId: user.userId,
          operatorId: generateId(),
          phoneNumber: phone,
        });
        await this.loginModel.create({ userId: user.userId });
      } else if (role == roleType.PATIENT) {
        // Create patient record
        await this.patientModel.create({
          userId: user.userId,
          phone: phone,
          role: roleType.PATIENT,
          id: uuid(),
          fcmToken: fcmToken || null
        });
        await this.loginModel.create({ userId: user.userId });

        // Create FCM token for new patient
        if (fcmToken) {
          await this.fcmModel.create({
            userId: user.userId,
            fcmToken
          });
        }
      } else if (role == roleType.DOCTOR) {
        // Create doctor record
        await this.doctorModel.create({
          userId: user.userId,
          phone: phone,
          role: roleType.DOCTOR,
          id: uuid(),
          fcmToken: fcmToken || null
        });
        await this.loginModel.create({ userId: user.userId });

        // Create FCM token for new doctor
        if (fcmToken) {
          await this.fcmModel.create({
            userId: user.userId,
            fcmToken
          });
        }
      } else if (role == roleType.PROVIDER) {
        await this.medicalProvider.create({
          userId: user.userId,
          phone: phone,
          role: roleType.PROVIDER,
          providerId: uuid(),
        });
        await this.loginModel.create({ userId: user.userId });
        if (fcmToken) {
          await this.fcmModel.create({ userId: user.userId, fcmToken });
        }
      } else if (role == roleType.ORGANIZATION) {
        // Organization record created via onboarding flow; only USER + Login here
        await this.loginModel.create({ userId: user.userId });
        if (fcmToken) {
          await this.fcmModel.create({ userId: user.userId, fcmToken });
        }
      } else {
        throw new BadRequestException('invalid role');
      }
    } else {
      // For existing users, update FCM token if provided
      if (fcmToken) {
        await this.fcmModel.findOneAndUpdate(
          { userId: user.userId },
          { fcmToken },
          { upsert: true, new: true }
        );

        // Also update FCM token in patient record if it's a patient
        if (role === roleType.PATIENT) {
          await this.patientModel.findOneAndUpdate(
            { userId: user.userId },
            { fcmToken },
            { new: true }
          );
        }
      }
    }

    // Get user details based on role
    if (user.role == roleType.DRIVER) {
      userDetail = await this.driverModel
        .findOne({ userId: user.userId })
        .lean();
    } else if (user.role == roleType.OPERATOR) {
      userDetail = await this.operatorModel
        .findOne({ userId: user.userId })
        .lean();
    } else if (user.role == roleType.PATIENT) {
      userDetail = await this.patientModel
        .findOne({ userId: user.userId })
        .lean();
    } else if (user.role == roleType.DOCTOR) {
      userDetail = await this.doctorModel
        .findOne({ userId: user.userId })
        .lean();
    } else if (user.role == roleType.PROVIDER) {
      userDetail = await this.medicalProvider
        .findOne({ userId: user.userId })
        .lean();
    } else if (user.role == roleType.ORGANIZATION) {
      userDetail = await this.organizationModel
        .findOne({ userId: user.userId })
        .lean();
    }

    const token = await this.jwtService.sign(
      { userId: user.userId, role },
      { expiresIn: '1d' },
    );

    let fcmdata = await this.fcmModel.findOne({userId: user.userId});

    return {
      ...userDetail,
      isNewUser,
      token,
      role,
      fcmToken: fcmToken || null || fcmdata?.fcmToken
    };
  }

  async socialLogin(model: SocialLoginDto) {
  const { platformId, platform, role, fcmToken, phone, driverRoleType } = model;

  let user = await this.userModel.findOne({ platformId, platform, role });

  let isNewUser = false;
  let userDetail = null;

  if (!user) {
    isNewUser = true;
    user = await this.userModel.create({
      userId: generateId(),
      platformId,
      platform,
      phoneNumber: phone || null,
      role,
    });

    // Create related role entry
    if (role === roleType.DRIVER) {
      await this.driverModel.create({
        userId: user.userId,
        driverId: generateId(),
        phoneNumber: phone || null,
        driverType: driverRoleType,
      });
    } else if (role === roleType.OPERATOR) {
      await this.operatorModel.create({
        userId: user.userId,
        operatorId: generateId(),
        phoneNumber: phone || null,
      });
    } else if (role === roleType.PATIENT) {
      await this.patientModel.create({
        userId: user.userId,
        phone: phone || null,
        role,
        id: generateId(),
        fcmToken: fcmToken || null,
      });
    } else if (role === roleType.DOCTOR) {
      await this.doctorModel.create({
        userId: user.userId,
        phone: phone || null,
        role,
        id: generateId(),
        fcmToken: fcmToken || null,
      });
    } else if (role === roleType.PROVIDER) {
      await this.medicalProvider.create({
        userId: user.userId,
        phone: phone || null,
        role,
        providerId: generateId(),
      });
    } else if (role === roleType.ORGANIZATION) {
      // Organization record created via onboarding flow
    } else {
      throw new BadRequestException('Invalid role');
    }

    await this.loginModel.create({ userId: user.userId });

    // Create FCM record
    if (fcmToken) {
      await this.fcmModel.create({
        userId: user.userId,
        fcmToken,
      });
    }
  } else {
    // Update FCM if present
    if (fcmToken) {
      await this.fcmModel.findOneAndUpdate(
        { userId: user.userId },
        { fcmToken },
        { upsert: true, new: true },
      );

      if (role === roleType.PATIENT) {
        await this.patientModel.findOneAndUpdate(
          { userId: user.userId },
          { fcmToken },
          { new: true },
        );
      }
    }
  }

  // Get user details based on role
  if (role === roleType.DRIVER) {
    userDetail = await this.driverModel.findOne({ userId: user.userId }).lean();
  } else if (role === roleType.OPERATOR) {
    userDetail = await this.operatorModel.findOne({ userId: user.userId }).lean();
  } else if (role === roleType.PATIENT) {
    userDetail = await this.patientModel.findOne({ userId: user.userId }).lean();
  } else if (role === roleType.DOCTOR) {
    userDetail = await this.doctorModel.findOne({ userId: user.userId }).lean();
  } else if (role === roleType.PROVIDER) {
    userDetail = await this.medicalProvider.findOne({ userId: user.userId }).lean();
  } else if (role === roleType.ORGANIZATION) {
    userDetail = await this.organizationModel.findOne({ userId: user.userId }).lean();
  }

  const token = await this.jwtService.sign(
    { userId: user.userId, role },
    { expiresIn: '1d' },
  );

  const fcmData = await this.fcmModel.findOne({ userId: user.userId });

  return {
    ...userDetail,
    isNewUser,
    token,
    role,
    fcmToken: fcmToken || null || fcmData?.fcmToken,
  };
}

  async forgotPassword(model: ForgotPasswordDto) {
    try {
      const { phone, email, role } = model;

      if (!phone && !email) {
        throw new BadRequestException('Please provide phone number or email');
      }

      const query: any = { role };
      if (phone) query.phoneNumber = { $in: this.buildPhoneVariants(phone) };
      if (!phone && email) query.email = email;

      // Find user by phone/email and role
      const user = await this.userModel.findOne(query);

      if (!user) {
        throw new BadRequestException('User not found with provided details');
      }

      if (!user.phoneNumber) {
        throw new BadRequestException('Phone number not available for this user');
      }

      // Send OTP via Msg91. DB may store with/without +91, normalize before sending.
      await this.msg91Service.sendOtp(this.normalizeForOtp(user.phoneNumber), '');

      return {
        status: true,
        message: 'OTP sent successfully to your phone number',
      };
    } catch (error) {
      throw error;
    }
  }

  async resetPassword(model: ResetPasswordDto) {
    try {
      const { phone, email, otp, role, newPassword } = model;

      if (!phone && !email) {
        throw new BadRequestException('Please provide phone number or email');
      }

      const query: any = { role };
      if (phone) query.phoneNumber = { $in: this.buildPhoneVariants(phone) };
      if (!phone && email) query.email = email;

      // Find user by phone/email and role
      const user = await this.userModel.findOne(query);

      if (!user) {
        throw new BadRequestException('User not found');
      }

      if (!user.phoneNumber) {
        throw new BadRequestException('Phone number not available for this user');
      }

      // Verify OTP against normalized number.
      const isVerified = await this.msg91Service.verifyOtp(
        this.normalizeForOtp(user.phoneNumber),
        otp,
      );
      if (!isVerified) {
        throw new UnauthorizedException('Invalid or expired OTP');
      }

      // Hash new password
      const hashedPassword = hashPassword(newPassword);

      // Update password in USER collection
      user.password = hashedPassword;
      user.modifiedOn = new Date();
      await user.save();

      // Also update password in Login collection if exists
      const loginRecord = await this.loginModel.findOne({ userId: user.userId });
      if (loginRecord) {
        loginRecord.password = hashedPassword;
        loginRecord.modifiedOn = new Date();
        await loginRecord.save();
      }

      return {
        status: true,
        message: 'Password reset successfully',
      };
    } catch (error) {
      throw error;
    }
  }

  private buildPhoneVariants(phone: string): string[] {
    const input = (phone || '').trim();
    const digitsOnly = input.replace(/\D/g, '');
    const localNumber =
      digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;

    const variants = new Set<string>([input]);
    if (localNumber) {
      variants.add(localNumber);
      variants.add(`+91${localNumber}`);
      variants.add(`91${localNumber}`);
    }

    return Array.from(variants);
  }

  private normalizeForOtp(phone: string): string {
    const digitsOnly = (phone || '').replace(/\D/g, '');
    const localNumber =
      digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;
    if (!localNumber) return phone;
    return `91${localNumber}`;
  }


}
