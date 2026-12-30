import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { z } from 'zod';
import { NotifyService } from '../notifications/notification.service';
const RecipientSchema = z
  .object({
    mobiles: z.string(),
  })
  .catchall(z.string());

export const Msg91SmsPayloadSchema = z.object({
  template_id: z.string().min(1, 'Template ID is required'),
  short_url: z.union([z.literal('1'), z.literal('0')]),
  short_url_expiry: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(Number(val)), {
      message: 'short_url_expiry must be a numeric string if provided',
    }),
  realTimeResponse: z.union([z.literal('1'), z.literal('0')]).optional(),
  recipients: z
    .array(RecipientSchema)
    .nonempty('At least one recipient is required'),
});

export type Msg91SmsPayload = z.infer<typeof Msg91SmsPayloadSchema>;

@Injectable()
export class Msg91Service {
  private readonly axiosInstance: AxiosInstance;
  private readonly authKey: string;
  private readonly templateId: string;

  constructor(
    private configService: ConfigService,
    @Inject(forwardRef(() => NotifyService))
    private readonly notificationService: NotifyService,
  ) {
    this.authKey = this.configService.get<string>('AUTH_KEY');
    this.templateId = this.configService.get<string>('OTP_ID');
    this.axiosInstance = axios.create({
      baseURL: this.configService.get<string>('MSG_91_URL'),
      timeout: 5000,
      headers: {
        authKey: this.authKey,
      },
    });
  }

  async sendOtp(mobile: string, name: string): Promise<any> {
    try {
      const response = await this.axiosInstance.post(
        '/otp',
        {
          name: name,
          OTP: '',
        },
        {
          params: {
            authkey: this.authKey,
            mobile: mobile,
            template_id: this.templateId,
            otp_expiry: 5,
            realTimeResponse: 1,
          },
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data;
    } catch (error) {
      console.error('MSG91 OTP Error:', error.response?.data || error.message);
      throw new Error('Failed to send OTP');
    }
  }

  async verifyOtp(mobile: string, otp: string): Promise<boolean> {
    try {
      const response = await axios.get(
        '/otp/verify',
        {
          params: {
            otp,
            mobile,
          },
          headers: {
            authkey: this.authKey,
          },
        },
      );

      // console.log('OTP Verify Response:', response.data);
      return response.data.type === 'success';
    } catch (error) {
      console.error(
        'OTP Verification Error:',
        error.response?.data || error.message,
      );
      return false;
    }
  }
  async sendSms(model: Msg91SmsPayload) {
    try {
      const safeData = Msg91SmsPayloadSchema.safeParse(model);
      if (safeData.error) throw safeData.error;
      const data = await this.axiosInstance.post('/flow', safeData.data);
      return [null, data];
    } catch (Err) {
      return [Err, null];
    }
  }

  async sendSmsMessage(model: {
    trigger: string;
    language: string;
    placeholders?: Record<string, string>;
    mobile: string;
  }) {
    try {
      const { trigger, language = 'en', placeholders, mobile } = model;

      const [err, res] =
        await this.notificationService.getTriggerDetail(trigger);

      if (err) throw err;

      const template = res.template?.find((t) => t?.language === language);

      if (!template) throw new Error(`${language} template does not exist`);

      const payload = {
        template_id: template.msg91_template_id as string,
        short_url: '0',
        recipients: [
          {
            mobiles: mobile,
            ...placeholders,
          },
        ],
      };

      const [smsErr, smsRes] = await this.sendSms(payload as Msg91SmsPayload);
      if (smsErr) throw smsErr;
      return [null, smsRes];
    } catch (err) {
      return [err, null];
    }
  }
  async sendSmsMessages(model: {
    trigger: string;
    language: string;
    payload: {
      placeholders?: Record<string, string>;
      mobile: string;
    }[]
  }) {
    try {
      const { trigger, language = 'en', payload:msgPayload } = model;

      const [err, res] =
        await this.notificationService.getTriggerDetail(trigger);

      if (err) throw err;

      const template = res.template?.find((t) => t?.language === language);

      if (!template) throw new Error(`${language} template does not exist`);
      const senders = msgPayload.map(({mobile,placeholders})=>{
      const payload = {
        template_id: template.msg91_template_id as string,
        short_url: '0',
        recipients: [
          {
            mobiles: mobile,
            ...placeholders,
          },
        ],
      };
      return this.sendSms(payload as Msg91SmsPayload);
      })
     const resSenders = await Promise.all(senders)
      return [null, true];
    } catch (err) {
      return [err, null];
    }
  }
}

// const payload = {
//   template_id: 'template123',
//   short_url: '1',
//   recipients: [
//     {
//       mobiles: '919876543210',
//       VAR1: 'John',
//       VAR2: '10 AM',
//       VAR3: 'OTP123', // Works dynamically
//     },
//   ],
// };

// example  const [err,data] = await Msg91Service.sendSms({...options})
