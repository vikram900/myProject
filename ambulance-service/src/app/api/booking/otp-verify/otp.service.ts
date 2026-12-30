import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { AMBULANCE_BOOKING_OTP,MEDICAL_EMERGENCY_CALL } from 'src/app/constants';
import { Msg91Service } from 'src/app/services/msg91/msg91.service';

@Injectable()
export class OtpService {
  private otpStorage: Map<string, { otp: string; expiresAt: number }> = new Map();
  private verifiedUsers: Set<string> = new Set();

  constructor(
    private readonly msg91Service: Msg91Service,
  ) {

  }
  async generateOtp(phone: string): Promise<any> {
    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000;
    this.otpStorage.set(phone, { otp, expiresAt });
      const e = await this.msg91Service.sendSmsMessage({
      trigger: AMBULANCE_BOOKING_OTP,
      mobile: phone,
      placeholders: {
        otp,
      },
      language: 'en',
    });
    return true;
  }

  isVerified(phone: string): boolean {
    return this.verifiedUsers.has(phone);
  }

  verifyOtp(phone: string, otp: string): boolean {
    const storedOtp = this.otpStorage.get(phone);
    if (!storedOtp || storedOtp.otp !== otp || storedOtp.expiresAt < Date.now()) {
      return false;
    }
    this.otpStorage.delete(phone);
    this.verifiedUsers.add(phone);
    return true;
  }

  
}

// import * as twilio from 'twilio';

// const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// async generateOtp(phone: string): string {
//   const otp = crypto.randomInt(100000, 999999).toString();
//   const expiresAt = Date.now() + 5 * 60 * 1000;
//   this.otpStorage.set(phone, { otp, expiresAt });

//   // Send OTP via SMS
//   await client.messages.create({
//     body: `Your OTP is ${otp}`,
//     from: process.env.TWILIO_PHONE_NUMBER,
//     to: phone,
//   });

//   return otp;
// }