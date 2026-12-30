import { ApiProperty, } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsString,
  IsPhoneNumber,
  IsDateString,
  IsObject,
  IsArray,
  IsBoolean,
  IsOptional,
  IsDate,
  IsNumber,
  ValidateNested
} from 'class-validator';

export class CreateChatToken {

  @ApiProperty({default:1000})
  expireTimeInSeconds: number;

  @ApiProperty({required:true})
  account:string
}

export class LoginRtmTokenDto {
  @ApiProperty({default:"1223"})
  userId: string;

  @ApiProperty({default:1000})
  token: string;
}
export class CreateMessageDto {
  @ApiProperty({})
  senderId: string;
  @ApiProperty({})
  channel: string;
  @ApiProperty({})
  content: string;
  @ApiProperty({})
  contentType: string;
}
export class CreateGroupDto {
  @ApiProperty({})
  channel: string;
  @ApiProperty({})
  members: [];
}

export class GroupDetailsDto {
  @ApiProperty({})
  @IsString()
  action: string;
  @ApiProperty({})
  @IsString()
  application: string;
  @ApiProperty({})
  @IsString()
  applicationName: string;
  @ApiProperty({})
  @IsObject()
  data: Record<string, any>;
  @ApiProperty({})
  @IsNumber()
  duration: number;
  @ApiProperty({})
  @IsArray()
  @IsObject({ each: true }) // Ensures all elements are objects
  entities: any[];
  @ApiProperty({})
  @IsString()
  organization: string; // ✅ Corrected type
  @ApiProperty({})
  @IsObject()
  properties: Record<string, any>;
  @ApiProperty({})
  @IsNumber()
  timestamp: number;
  @ApiProperty({})
  @IsString()
  uri: string;
}

export class AgoraUserDetailsDto {
  @ApiProperty()
  @IsString()
  uuid: string;
  @ApiProperty()
  type: string;
  @ApiProperty()
  @IsNumber()
  created: number;
  @ApiProperty()
  @IsNumber()
  modified: number;
  @ApiProperty()
  @IsString()
  username: string;
  @ApiProperty()
  @IsBoolean()
  activated: boolean;
}
export class UserDto {
  @ApiProperty()
  @IsNumber()
  id: number;

  @ApiProperty()
  @IsString()
  first_name: string;

 @ApiProperty()
  @IsString()
  last_name: string;

 @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  phone_number?: string;

 @ApiProperty({})
  @IsOptional()
  @IsString()
  picture?: string;

 @ApiProperty({})
  @IsOptional()
  @IsNumber()
  emergency_contact?: number;
  @ApiProperty({ type: AgoraUserDetailsDto })
  agoraUserDetails: Record<any, any>;
  @ApiProperty({ type: GroupDetailsDto })
  groupDetails: Record<any, any>;
 
}
export class FamilyDto extends UserDto {}


export class CreateUserDataDto {
  @ApiProperty({ type: [UserDto] })
  userDetails:  Record<any, any>;
  @ApiProperty({ type: [FamilyDto] })
  family: Record<any, any>;


}

