import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto, CreateTokenDto, GenerateTokensDto } from './dto';
import { RtcRole, RtcTokenBuilder, RtmTokenBuilder, RtmRole } from 'agora-access-token';
import { ConfigService } from '@nestjs/config';
import { FamilymemberService } from 'src/app/services/familymember/familymember.service';

@Injectable()
export class AgoraService {
  private readonly appId: string;
  private readonly appCertificate: string;
  private readonly tokenExpirationSeconds: number;
  agoraBaseURL: string;

  constructor(
    private readonly familyMemberService: FamilymemberService,
    private configService: ConfigService,
  ) {
    this.appId = this.configService.get<string>('AGORA_APP_ID');
    this.appCertificate = this.configService.get<string>('AGORA_APP_CERTIFICATE');
    this.agoraBaseURL = this.configService.get<string>('AGORA_BASE_URL');
    const hours = this.configService.get<number>('TOKEN_EXPIRATION_HOURS') ?? 24;
    this.tokenExpirationSeconds = hours * 3600;
  }

  /** Meetings-style: optional uid, role; expiration from env */
  generateUid(): number {
    return Math.floor(Math.random() * 1000000) + 1;
  }

  getHealthInfo(): {
    status: string;
    timestamp: string;
    environment: string;
    agoraAppId: string;
    agoraCertificate: string;
    services: { tokenGeneration: string; transcription: string };
  } {
    return {
      status: 'OK',
      timestamp: new Date().toISOString(),
      environment: this.configService.get<string>('NODE_ENV') || 'development',
      agoraAppId: this.appId ? 'configured' : 'missing',
      agoraCertificate: this.appCertificate ? 'configured' : 'missing',
      services: {
        tokenGeneration: 'available',
        transcription: 'available',
      },
    };
  }

  async generateTokensMeetingsStyle(dto: GenerateTokensDto): Promise<{
    rtcToken: string;
    rtmToken: string;
    uid: number;
    appId: string;
    channelName: string;
    expiresAt: number;
  }> {
    const { channelName, role = 'publisher' } = dto;
    const userUid = dto.uid ?? this.generateUid();
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + this.tokenExpirationSeconds;

    const rtcRole = role === 'subscriber' ? RtcRole.SUBSCRIBER : RtcRole.PUBLISHER;
    const rtcToken = RtcTokenBuilder.buildTokenWithUid(
      this.appId,
      this.appCertificate,
      channelName,
      userUid,
      rtcRole,
      privilegeExpiredTs,
    );

    const rtmToken = RtmTokenBuilder.buildToken(
      this.appId,
      this.appCertificate,
      String(userUid),
      RtmRole.Rtm_User,
      privilegeExpiredTs,
    );

    return {
      rtcToken,
      rtmToken,
      uid: userUid,
      appId: this.appId,
      channelName,
      expiresAt: privilegeExpiredTs,
    };
  }

  // async addUser(model: CreateUserDto) {

  //   try {
  //     const { firstName, lastName, userName, userType, officialEmail, password } = model;
  //     const payload = {
  //       userId: uuid(),
  //       firstName,
  //       lastName,
  //       userName,
  //       userType,
  //       officialEmail,
  //       password,
  //     };
  //     const data = await this.UserModel.create(payload);
  //     return data;
  //   } catch (error) {
  //     throw error.message;
  //   }
  // }

// token for video call and audio call
 
async generateRtcToken(model: CreateTokenDto) {
  try {
    const { expireTimeInSeconds, role, channelName,userId} = model;

    // const data = await this.familyMemberService.getFamilyMember(userId);

    // let userInfo = null;

    // if (data.userDetails && data.userDetails.length > 0) {
    //   const user = data.userDetails[0]; 
    //   userInfo = {
    //     id:user.id,
    //     first_name: user.first_name,
    //     last_name: user.last_name,
    //     profilePic: user.picture,

    //   };
    // }

    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpireTimestamp = currentTimestamp + expireTimeInSeconds;

    const roles = {
      publisher: RtcRole.PUBLISHER,
      subscriber: RtcRole.SUBSCRIBER,
    };

    const agoraRole = roles[role];

    if (!agoraRole) {
      throw new BadRequestException(`Invalid role`);
    }

    const uid = userId
    const token = RtcTokenBuilder.buildTokenWithUid(
      this.appId,
      this.appCertificate,
      channelName,
      uid,
      agoraRole,
      privilegeExpireTimestamp
    );

    return {
      token,
      expireAt: privilegeExpireTimestamp,
      channelName,
      role,
      uid,
      // userInfo,
    };
  } catch (error) {
    throw new BadRequestException(`Failed to generate RTC token: ${error.message}`);
  }
}



  // generateUid() {
  //   return Math.floor(Math.random() * (2 ** 32));
  // }

}
