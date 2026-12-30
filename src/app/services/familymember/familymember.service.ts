import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { ConfigService } from '@nestjs/config'

@Injectable()
export class FamilymemberService {
    private axiosInstance: AxiosInstance;

  constructor(private readonly config: ConfigService) {
    this.axiosInstance = axios.create({
      baseURL: this.config.get('NOTIFICATION_URL'),
      timeout: 5000,

    });
  }

//   async getFamilyMember(token: string): Promise<any> {
//     try {
//       const response = await this.axiosInstance.get('/emergency', {
//         params: {
//           token: token,
//         },
//       });
//       return response.data; 
//     } catch (error) {
//       console.error('Error fetching family members:', error.message);
//       throw new Error('Failed to fetch family members');
//     }
//   }

  async getFamilyMember(userId: number): Promise<any> {
    try {
        const response = await this.axiosInstance.get(`/emergency/sos/${userId}`,{headers:{['Content-Type']:"application/json"}});
        return response.data;
    } catch (error) {
      console.error(`Error fetching SOS details for user ID ${userId}:`, error.message);
      throw new Error('Failed to fetch SOS details');
    }
  }

  async getUserDetails(userId: number, token: string,type:string): Promise<any> {
    try {
    
      const url = `/emergency/user-details/${type}/${userId}?token=${encodeURIComponent(token)}`;
      const response = await this.axiosInstance.get(url, {
        headers: { 'Content-Type': 'application/json' },
      });
  
      // Return the response data
      return response.data;
    } catch (error) {
      // Log the error and rethrow it
      console.error(`Error fetching user details for user ID ${userId}:`, error.message);
      throw new Error('Failed to fetch user details');
    }
  }
  
}


