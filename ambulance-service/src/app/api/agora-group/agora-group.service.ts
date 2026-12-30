import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { CreateGroupDto } from './dto/create-group.dto';
import { AxiosError } from 'axios';
import { ChatTokenBuilder } from "agora-token";

@Injectable()
export class AgoraGroupService {
  private readonly agoraBaseUrl: string;
  private readonly logger = new Logger(AgoraGroupService.name);
  private readonly appId: string;
  private readonly appCertificate: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.agoraBaseUrl = this.configService.get('AGORA_BASE_URL');
    this.appId = this.configService.get<string>('AGORA_APP_ID');
    this.appCertificate = this.configService.get<string>('AGORA_APP_CERTIFICATE');
  }

  private getAccessToken(): string {
    return ChatTokenBuilder.buildAppToken(this.appId, this.appCertificate, 3600); // 1 hour expiration
  }

  // Group Management
  private mapToAgoraRequest(createGroupDto: CreateGroupDto) {
    return {
      name: createGroupDto.group_name,
      owner: createGroupDto.created_by,
      public: true,
      members: createGroupDto.members,
      description: createGroupDto.group_description || '',
    };
  }

  private mapToResponse(agoraResponse: any) {
    return {
      success: true,
      message: 'Operation successful',
      data: {
        group_id: agoraResponse.groupid,
        created_at: agoraResponse.createdAt || new Date().toISOString(),
        call_room: agoraResponse.groupid
      }
    };
  }

  private handleAgoraError(error: AxiosError) {
    this.logger.error('Agora API Error', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      stack: error.stack
    });

    const agoraError = error.response?.data as {
      error?: string;
      message?: string;
      code?: number;
      details?: Record<string, any>;
      error_description: string;
    };

    return {
      success: false,
      message: agoraError?.message || 'Agora API operation failed',
      error: {
        code: agoraError?.code || error.response?.status || 500,
        type: agoraError?.error_description || 'AgoraAPIError',
        details: agoraError?.details || null,
        timestamp: new Date().toISOString()
      },
      data: null
    };
  }

  // User Operations
  async createUser(username: string) {
    const url = `${this.agoraBaseUrl}/users`;
    const accessToken = this.getAccessToken();
    
    try {
      const response = await firstValueFrom(
        this.httpService.post(url, { username }, { 
          headers: { Authorization: `Bearer ${accessToken}` } 
        })
      );
      
      return {
        success: true,
        message: 'User created successfully',
        data: response.data
      };
    } catch (error) {
      if (error.isAxiosError) {
        return this.handleAgoraError(error);
      }
      return this.handleGenericError(error);
    }
  }

  async ensureUserExists(username: string): Promise<{
    success: boolean;
    message: string;
    data: any;
    userExisted?: boolean;
  }> {
    try {
      // First, try to get the user to check if they exist
      const getUserResult = await this.getUser(username);
      
      if (getUserResult.success) {
        // User exists, return success
        return {
          success: true,
          message: 'User already exists',
          data: getUserResult.data,
          userExisted: true
        };
      } else {
        // User doesn't exist, create them
        const createUserResult = await this.createUser(username);
        
        if (createUserResult.success) {
          return {
            success: true,
            message: 'User created successfully',
            data: createUserResult.data,
            userExisted: false
          };
        } else {
          return {
            ...createUserResult,
            userExisted: false
          };
        }
      }
    } catch (error) {
      this.logger.error('Error in ensureUserExists', error);
      return {
        ...this.handleGenericError(error),
        userExisted: false
      };
    }
  }

  async getUser(username: string) {
    const url = `${this.agoraBaseUrl}/users/${username}`;
    const accessToken = this.getAccessToken();
    
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { 
          headers: { Authorization: `Bearer ${accessToken}` } 
        })
      );
      
      return {
        success: true,
        message: 'User retrieved successfully',
        data: response.data
      };
    } catch (error) {
      if (error.isAxiosError) {
        return this.handleAgoraError(error);
      }
      return this.handleGenericError(error);
    }
  }

  async deleteUser(username: string) {
    const url = `${this.agoraBaseUrl}/users/${username}`;
    const accessToken = this.getAccessToken();
    
    try {
      const response = await firstValueFrom(
        this.httpService.delete(url, { 
          headers: { Authorization: `Bearer ${accessToken}` } 
        })
      );
      
      return {
        success: true,
        message: 'User deleted successfully',
        data: response.data
      };
    } catch (error) {
      if (error.isAxiosError) {
        return this.handleAgoraError(error);
      }
      return this.handleGenericError(error);
    }
  }

  // Group Membership Operations
  async addUsersToGroup(groupId: string, usernames: string[]) {
    const url = `${this.agoraBaseUrl}/chatgroups/${groupId}/users`;
    const accessToken = this.getAccessToken();
    
    try {

      
      const response = await firstValueFrom(
        this.httpService.post(url, { usernames }, { 
          headers: { Authorization: `Bearer ${accessToken}` } 
        })
      );
      
      return {
        success: true,
        message: 'Users added to group successfully',
        data: response.data
      };
    } catch (error) {
      if (error.isAxiosError) {
        return this.handleAgoraError(error);
      }
      return this.handleGenericError(error);
    }
  }

  async removeUserFromGroup(groupId: string, username: string) {
    const url = `${this.agoraBaseUrl}/chatgroups/${groupId}/users/${username}`;
    const accessToken = this.getAccessToken();
    
    try {
      const response = await firstValueFrom(
        this.httpService.delete(url, { 
          headers: { Authorization: `Bearer ${accessToken}` } 
        })
      );
      
      return {
        success: true,
        message: 'User removed from group successfully',
        data: response.data
      };
    } catch (error) {
      if (error.isAxiosError) {
        return this.handleAgoraError(error);
      }
      return this.handleGenericError(error);
    }
  }

  async getGroupMembers(groupId: string) {
    const url = `${this.agoraBaseUrl}/chatgroups/${groupId}/users`;
    const accessToken = this.getAccessToken();
    
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { 
          headers: { Authorization: `Bearer ${accessToken}` } 
        })
      );
      
      return {
        success: true,
        message: 'Group members retrieved successfully',
        data: response.data
      };
    } catch (error) {
      if (error.isAxiosError) {
        return this.handleAgoraError(error);
      }
      return this.handleGenericError(error);
    }
  }

  async createGroup(createGroupDto: CreateGroupDto) {
    const url = `${this.agoraBaseUrl}/chatgroups`;
    const agoraRequest = this.mapToAgoraRequest(createGroupDto);
    const accessToken = this.getAccessToken();
    
    try {
      const response = await firstValueFrom(
        this.httpService.post(url, agoraRequest, { 
          headers: { Authorization: `Bearer ${accessToken}` } 
        })
      );
      
      return this.mapToResponse(response.data.data);
    } catch (error) {
      if (error.isAxiosError) {
        return this.handleAgoraError(error);
      }
      return this.handleGenericError(error);
    }
  }

  async deleteGroup(groupId: string) {
    const url = `${this.agoraBaseUrl}/chatgroups/${groupId}`;
    const accessToken = this.getAccessToken();
    
    try {
      const response = await firstValueFrom(
        this.httpService.delete(url, { 
          headers: { Authorization: `Bearer ${accessToken}` } 
        })
      );
      
      return {
        success: true,
        message: 'Group deleted successfully',
        data: response.data
      };
    } catch (error) {
      if (error.isAxiosError) {
        return this.handleAgoraError(error);
      }
      return this.handleGenericError(error);
    }
  }

 
  async ensureUserAndAddToGroup(username: string, groupId: string): Promise<{
    success: boolean;
    message: string;
    data?: any;
    userExisted?: boolean;
    addedToGroup?: boolean;
  }> {
    try {
    
      const userResult = await this.ensureUserExists(username);
      
      if (!userResult.success) {
        return {
          success: false,
          message: `Failed to ensure user exists: ${userResult.message}`,
          userExisted: false,
          addedToGroup: false
        };
      }

      
      const addToGroupResult = await this.addUsersToGroup(groupId, [username]);
      
      if (addToGroupResult.success) {
        return {
          success: true,
          message: `User ${username} successfully ensured and added to group ${groupId}`,
          data: {
            userResult: userResult.data,
            groupResult: addToGroupResult.data
          },
          userExisted: userResult.userExisted,
          addedToGroup: true
        };
      } else {
        return {
          success: false,
          message: `User ${username} exists but failed to add to group: ${addToGroupResult.message}`,
          data: userResult.data,
          userExisted: userResult.userExisted,
          addedToGroup: false
        };
      }
    } catch (error) {
      this.logger.error('Error in ensureUserAndAddToGroup', error);
      return {
        success: false,
        message: 'Internal error in ensureUserAndAddToGroup',
        userExisted: false,
        addedToGroup: false
      };
    }
  }

  private handleGenericError(error: any) {
    this.logger.error('Internal Server Error', {
      message: error.message,
      stack: error.stack
    });

    return {
      success: false,
      message: 'Internal server error',
      error: {
        code: 500,
        type: 'InternalError',
        details: null,
        timestamp: new Date().toISOString()
      },
      data: null
    };
  }
}