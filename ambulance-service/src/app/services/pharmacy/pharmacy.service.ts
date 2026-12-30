import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PharmacyService {
  private readonly logger = new Logger(PharmacyService.name);
  private axiosInstance: AxiosInstance;

  constructor(private readonly config: ConfigService) {
    const notificationUrl = this.config.get('NOTIFICATION_URL') || 'https://development-notifications.docty.life';
    this.axiosInstance = axios.create({
      baseURL: notificationUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Assign rider to pharmacy order
   * POST /pharmacy/assing-rider/{orderId}
   */
  async assignRider(orderId: string, riderId: string): Promise<[Error | null, any]> {
    try {
      const payload = {
        orderId: orderId,
        rider_id: riderId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const response = await this.axiosInstance.post(
        `/pharmacy/assing-rider/${orderId}`,
        payload
      );

      this.logger.log(`Rider ${riderId} assigned to order ${orderId}`);
      return [null, response.data];
    } catch (error) {
      this.logger.error(`Failed to assign rider to pharmacy order: ${error.message}`, error);
      return [error, null];
    }
  }

  async sendDeliveryStatusUpdate(
    orderId: string,
    riderId: string,
    status: string,
    meta?: Record<string, any>
  ): Promise<[Error | null, any]> {
    try {
      const payload = {
        order_id: orderId,
        rider_id: riderId,
        status: status,
        meta: meta || {},
      };

      const response = await this.axiosInstance.post(
        '/pharmacy/delivery-status-update',
        payload
      );

      this.logger.log(`Delivery status update sent: ${status} for order ${orderId}`);
      return [null, response.data];
    } catch (error) {
      this.logger.error(`Failed to send delivery status update: ${error.message}`, error);
      return [error, null];
    }
  }
}

