import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsArray, ArrayNotEmpty } from 'class-validator';

export class SendInviteDto {
  @ApiProperty({
    description: 'The ID of the social app to invite users to',
    example: 'social-app-123'
  })
  @IsString()
  @IsNotEmpty()
  socialAppId: string;

  @ApiProperty({
    description: 'Array of user IDs to invite to the social app',
    example: ['user-456', 'user-789']
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  invitedUserIds: string[];

  @ApiProperty({
    description: 'Optional message to include with the invite',
    example: 'Join our amazing community!',
    required: false
  })
  @IsOptional()
  @IsString()
  message?: string;
}

export class AcceptInviteDto {
  @ApiProperty({
    description: 'The ID of the invite to accept',
    example: 'invite-123'
  })
  @IsString()
  @IsNotEmpty()
  inviteId: string;
}

export class DeclineInviteDto {
  @ApiProperty({
    description: 'The ID of the invite to decline',
    example: 'invite-123'
  })
  @IsString()
  @IsNotEmpty()
  inviteId: string;
}

export class InvitePaginationDto {
  @ApiProperty({
    description: 'Page number for pagination',
    example: 1,
    required: false,
    default: 1
  })
  @IsOptional()
  pageNumber?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
    required: false,
    default: 10
  })
  @IsOptional()
  pageSize?: number = 10;

  @ApiProperty({
    description: 'Filter by invite status',
    example: 'pending',
    required: false,
    enum: ['pending', 'accepted', 'declined', 'expired']
  })
  @IsOptional()
  @IsString()
  status?: string;
}
