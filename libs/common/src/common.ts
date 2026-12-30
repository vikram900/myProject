import { randomInt } from 'crypto';

export const generateOtp = (length = 4): string => {
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += randomInt(0, 10).toString(); // 0-9 digit
  }
  return otp;
};
