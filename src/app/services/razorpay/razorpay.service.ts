import { Injectable } from '@nestjs/common';
import  Razorpay from 'razorpay';
import { ConfigService } from '@nestjs/config'
import * as crypto from 'crypto'
import { v4 as uuidv4 } from 'uuid';
@Injectable()
export class RazorpayGatewayService {
  private razorpay: Razorpay;
  
  constructor(private readonly config: ConfigService) {
    this.razorpay = new Razorpay({
     key_id: this.config.get('RAZOR_KEY_ID'),
      key_secret: this.config.get('RAZOR_SECRET_KEY'),
    });
  }

  async createOrder(options: any): Promise<any> {
    return this.razorpay.orders.create(options);
  }


  async verifySignature(signature: string, body: any): Promise<boolean> {
    if (!signature || !body) return false;

    const payload = JSON.stringify(body);
    const secret = this.config.get('RAZOR_SECRET_KEY');

    if (!secret) {
      throw new Error('RAZOR_SECRET_KEY not set in environment');
    }

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    return signature === expectedSignature;
  }

  async createQRCode(options: {
    type: 'upi_qr' | 'bharat_qr';
    name: string;
    usage: 'single_use' | 'multiple_use';
    fixed_amount?: boolean;
    payment_amount?: number;
    description?: string;
    customer_id?: string;
    close_by?: number;
    notes?: Record<string, any>;
  }): Promise<any> {
    try {
      const qrOptions = {
        ...options,
        close_by: options.close_by || Math.floor(Date.now() / 1000) + 180, // 3 minutes = 180 seconds (well above the 2-minute minimum)
        notes: options.notes && Object.keys(options.notes).length > 0 ? options.notes : { created_at: new Date().toISOString() },
        // Convert amount from rupees to paise (multiply by 100)
        payment_amount: options.payment_amount ? Math.round(options.payment_amount * 100) : options.payment_amount
      };
      
      console.log('Creating QR code with options:', qrOptions);
      
      const result = await this.razorpay.qrCode.create(qrOptions);
      console.log('QR code created successfully:', result);
      
      return result;
    } catch (error) {
      console.error('Error creating QR code:', error);
      throw new Error(`Razorpay QR code creation failed: ${error.message || error}`);
    }
  }

  async getQRCode(qrCodeId: string): Promise<any> {
    return this.razorpay.qrCode.fetch(qrCodeId);
  }

  async getAllQRCodes(options?: {
    count?: number;
    from?: number;
    to?: number;
  }): Promise<any> {
    return this.razorpay.qrCode.all(options);
  }

  async closeQRCode(qrCodeId: string): Promise<any> {
    return this.razorpay.qrCode.close(qrCodeId);
  }

  // Payment Link methods
  async createPaymentLink(options: {
    amount: number;
    currency?: string;
    accept_partial?: boolean;
    first_min_partial_amount?: number;
    expire_by?: number;
    reference_id?: string;
    description?: string;
    customer?: {
      name: string;
      contact: string;
      email: string;
    };
    notify?: {
      sms?: boolean;
      email?: boolean;
    };
    reminder_enable?: boolean;
    notes?: Record<string, any>;
    callback_url?: string;
    callback_method?: 'get' | 'post';
  }): Promise<any> {
    try {
      const referenceId = options.reference_id || `ref_${uuidv4()}`;
      
      const expireBy = options.expire_by || Math.floor(Date.now() / 1000) + (20 * 60); 
      
      const paymentLinkOptions = {
        ...options,
        reference_id: referenceId,
        expire_by: expireBy,
        currency: options.currency || 'INR',
        accept_partial: options.accept_partial || false,
        reminder_enable: options.reminder_enable || true,
        notify: options.notify || { sms: true, email: true },
        callback_method: options.callback_method || 'get',
        notes: options.notes || { created_at: new Date().toISOString() }
      } as any; // Type assertion to avoid TypeScript error

      console.log('Creating payment link with options:', paymentLinkOptions);
      console.log(`Payment link will expire at: ${new Date(expireBy * 1000).toISOString()}`);
      
      const result = await this.razorpay.paymentLink.create(paymentLinkOptions);
      console.log('Payment link created successfully:', result);
      
      return result;
    } catch (error) {
      console.error('Error creating payment link:', error);
      throw new Error(`Razorpay payment link creation failed: ${error.message || error}`);
    }
  }

  async getPaymentLink(paymentLinkId: string): Promise<any> {
    try {
      return await this.razorpay.paymentLink.fetch(paymentLinkId);
    } catch (error) {
      console.error('Error fetching payment link:', error);
      throw new Error(`Failed to fetch payment link: ${error.message || error}`);
    }
  }

  async getAllPaymentLinks(options?: {
    count?: number;
    from?: number;
    to?: number;
  }): Promise<any> {
    try {
      return await this.razorpay.paymentLink.all(options);
    } catch (error) {
      console.error('Error fetching payment links:', error);
      throw new Error(`Failed to fetch payment links: ${error.message || error}`);
    }
  }

  async cancelPaymentLink(paymentLinkId: string): Promise<any> {
    try {
      return await this.razorpay.paymentLink.cancel(paymentLinkId);
    } catch (error) {
      console.error('Error cancelling payment link:', error);
      throw new Error(`Failed to cancel payment link: ${error.message || error}`);
    }
  }
}
