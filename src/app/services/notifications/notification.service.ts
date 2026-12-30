import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { ConfigService } from '@nestjs/config'

@Injectable()
export class NotifyService {
  private axiosInstance: AxiosInstance;

  constructor(private readonly config: ConfigService) {
    this.axiosInstance = axios.create({
      baseURL: this.config.get('DOCTY_URL'),
      timeout: 5000,
    });
  }
 

  async getTriggerDetail(name: string): Promise<any> {
    try {
      const response = await this.axiosInstance.get(
        `/public-api/smstrigger_details`,
        {
          headers: { ['Content-Type']: 'application/json' },
          params: { name: name },
        },
      );
      return [null, response.data];
    } catch (error) {
      return [error, null];
    }
  }

  async getDoctorProfile(id: string): Promise<any> {
    try {
      const response = await this.axiosInstance.get(
        `/public-api/doctor-profile/${id}`,
        {
          headers: { ['Content-Type']: 'application/json' },
          params: { id: id },
        },
      );
      return [null, response.data];
    } catch (error) {
      return [error, null];
    }
  }

  async getDoctorFcmToken(
    userIds: string[],
    platform: string = 'android',
  ): Promise<any> {
    try {
      const response = await this.axiosInstance.post(
        `/public-api/doctorFcmToken`,
        {
          userIds,
          platform,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
      return [null, response.data];
    } catch (error) {
      return [error, null];
    }
  }

  async getDoctorList(): Promise<any> {
    try {
      const response = await this.axiosInstance.get(`/public-api/doctors`, {
        headers: { ['Content-Type']: 'application/json' },
      });
      return [null, response.data];
    } catch (error) {
      return [error, null];
    }
  }

  async CreateRequest(payload: {
    name: string;
    phone: string;
    doctor_id: string;
    doctor_phone: string;
    ambulance_booking_id: string;
    request_at: string;
    reason: string;
    user_id: string;
    fcmToken: string;
    status: number;
  }): Promise<any> {
    try {
      const response = await this.axiosInstance.post(
        '/ambulance/createRequest',
        {
          ...payload,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
      return [null, response.data];
    } catch (error) {
      return [error, null];
    }
  }
}
