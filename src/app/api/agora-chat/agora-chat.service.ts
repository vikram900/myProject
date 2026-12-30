import { Injectable, BadRequestException } from '@nestjs/common';
import { ChatTokenBuilder } from "agora-token"
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { UserData } from 'src/app/schema';
import { CreateChatToken, CreateMessageDto, CreateGroupDto, CreateUserDataDto } from './dto';
import { InjectModel } from '@nestjs/mongoose';
import { ChatGroup, ChatMessage } from 'src/app/schema';
import { v4 as uuid } from 'uuid';

@Injectable()
export class AgoraChatService {
  private readonly appId: string;
  private readonly appCertificate: string;
  constructor(
    @InjectModel(ChatGroup.name)
    private GroupModel: Model<ChatGroup>,
    @InjectModel(UserData.name)
    private UserModel: Model<UserData>,
    @InjectModel(ChatMessage.name)
    private MessageModel: Model<ChatMessage>,
    private configService: ConfigService,
  ) {
    this.appId = this.configService.get<string>('AGORA_APP_ID');
    this.appCertificate = this.configService.get<string>('AGORA_APP_CERTIFICATE');
  }

  async addUserDetail(model: CreateUserDataDto) {
    try {
      const { userDetails, family } = model;
  
     
      const userId = userDetails[0]?.id;
  
      if (!userId) {
        throw new Error("User ID is missing in userDetails.");
      }
  
      
      const data = await this.UserModel.findOneAndUpdate(
        { "userDetails.id": userId }, 
        { $set: { userDetails, family } }, 
        { new: true, upsert: true } 
      );
  
      return data;
    } catch (error) {
      throw new Error(`Error adding/updating user details: ${error.message}`);
    }
  }
  

  async getById(id: number) {
    const data = await this.UserModel.findOne({
      "userDetails": { $elemMatch: { id: id } }
    });

    if (!data) {
      throw new BadRequestException(`User with id ${id} not found`);
    }

    return data;
  }

  async getFamilyById(id: number) {
    const data = await this.UserModel.findOne(
      { "family.id": id },
      { "family.$": 1 } 
    );

    if (!data || !data.family || data.family.length === 0) {
      throw new BadRequestException(`Family member with id ${id} not found`);
    }

    return data.family[0]; 
}


  async generateUserToken(model: CreateChatToken) {
    try {
      const { expireTimeInSeconds, account } = model;
      const currentTimestamp = Math.floor(Date.now() / 1000);
      const privilegeExpireTimestamp = currentTimestamp + expireTimeInSeconds;

      const token = await ChatTokenBuilder.buildUserToken(this.appId, this.appCertificate, account, Number(expireTimeInSeconds));
      return {
        success: true,
        data: {
          account,
          privilegeExpireTimestamp,
          token,
        },
      };

    } catch (error) {
      throw new BadRequestException(`Failed to generate  token: ${error.message}`);
    }
  }

  async generateAppToken(model: CreateChatToken) {
    try {
      const { expireTimeInSeconds } = model
      const currentTimestamp = Math.floor(Date.now() / 1000);
      const privilegeExpireTimestamp = currentTimestamp + expireTimeInSeconds;

      const token = await ChatTokenBuilder.buildAppToken(this.appId, this.appCertificate, expireTimeInSeconds);
      return {
        success: true,
        data: {
          privilegeExpireTimestamp,
          token,
        },
      };

    } catch (error) {
      throw new BadRequestException(`Failed to generate token: ${error.message}`);
    }
  }

  generateUid() {
    return Math.floor(Math.random() * (2 ** 32));
  }

  async createGroup(model: CreateGroupDto) {

    try {
      const { channel, members } = model;
      const payload = {
        groupId: uuid(),
        channel,
        members,
        isDeleted: false,
        createdOn: new Date(),
        modifiedOn: new Date(),
      };
      const data = await this.GroupModel.create(payload);
      return data;
    } catch (error) {
      throw error.message;
    }
  }

  async createMessage(model: CreateMessageDto) {

    try {
      const { senderId, channel, content, contentType } = model;
      const payload = {
        messageId: uuid(),
        channel,
        senderId,
        content,
        contentType,
        isDeleted: false,
        createdOn: new Date(),
        modifiedOn: new Date(),
      };
      const data = await this.MessageModel.create(payload);
      return data;
    } catch (error) {
      throw error.message;
    }
  }

}
