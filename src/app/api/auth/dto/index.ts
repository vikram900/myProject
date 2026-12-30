import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNumberString, IsOptional, IsPhoneNumber, IsString, IsNotEmpty, MinLength } from 'class-validator';
import { roleType } from 'src/app/schema/user.schema';
import { driverRoleType } from 'src/app/schema';
export class sendLoginOtp {
  @ApiProperty()
  @IsPhoneNumber()
  phone: string;

  @ApiProperty()
  @IsEnum(roleType)
  role: string;
}

export class LoginOtpVerifyDto {
  @ApiProperty()
  @IsPhoneNumber()
  phone: string;

  @ApiProperty()
  @IsNumberString()
  otp: string;

  @ApiProperty()
  @IsEnum(roleType)
  role: string;

  @ApiProperty({required:false})
  fcmToken:string;
  
  @ApiProperty({required:false})
  @IsEnum(driverRoleType)
  @IsOptional()
  driverRoleType?:string;

}


export class SocialLoginDto {
  @ApiProperty()
  platformId: string;

  @ApiProperty()
  platform: string; // e.g. 'google', 'apple'

  @IsEnum(roleType)
   @ApiProperty({required:true, enum: roleType})
    role: string;

  @ApiProperty()
  fcmToken?: string;

  @ApiProperty()
  phone?: string;

  @ApiProperty()
  driverRoleType?: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty()
  @IsEnum(roleType)
  role: string;
}

export class ResetPasswordDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty()
  @IsNumberString()
  otp: string;

  @ApiProperty()
  @IsEnum(roleType)
  role: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  newPassword: string;
}