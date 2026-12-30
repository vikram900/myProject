import { Injectable } from '@nestjs/common';
import { Twilio } from 'twilio';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class TwilioService {
    private client: Twilio;

    constructor(private readonly config: ConfigService) {


        this.client = new Twilio(
            this.config.get('TWILIO_ACCOUNT_SID'),
        this.config.get('TWILIO_AUTH_TOKEN')
        );
    }

    async sendSms(to: string, body: string): Promise<any> {
        return this.client.messages.create({
            body,
            to,
            from: this.config.get('TWILIO_NO')
        });
    }

    async sendWhatsApp(to: string, body: string): Promise<any> {
        return this.client.messages.create({
            body,
            from: 'whatsapp:' + process.env.TWILIO_WHATSAPP_NUMBER,
            to: 'whatsapp:' + to,
        });
    }
}
