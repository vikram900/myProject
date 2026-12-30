import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';

export class CreateUserDto {
    @ApiProperty()
    firstName:string;
    @ApiProperty()
    lastName:string;
    @ApiProperty()
    userName:string;
    @ApiProperty()
    userType:string;
    @ApiProperty()
    officialEmail:string;
    @ApiProperty()
    password:string;
    
}
export class CreateTokenDto {
    @ApiProperty({enum:["publisher","subscriber"]})
    role:string;
    @ApiProperty()
    channelName:string;
    @ApiProperty()
    userId:number;
    // @ApiProperty()
    // userToken:string;
    // @ApiProperty()
    // type:string;
    @ApiProperty({default:10000})
    expireTimeInSeconds:number;
}

/** Meetings-style: channelName required, uid and role optional */
export class GenerateTokensDto {
  @ApiProperty({ example: 'channel1' })
  @IsString()
  @Matches(/^[a-zA-Z0-9_-]{1,64}$/, {
    message: 'Channel name must be alphanumeric with underscores/hyphens, max 64 characters',
  })
  channelName: string;

  @ApiProperty({ required: false, example: 12345 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  uid?: number;

  @ApiProperty({ enum: ['publisher', 'subscriber'], required: false, default: 'publisher' })
  @IsOptional()
  @IsString()
  role?: 'publisher' | 'subscriber' = 'publisher';
}