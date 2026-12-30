import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum } from 'class-validator';
import { GroupMemberRole } from 'src/app/schema/social.groupmember.schema';

export class AddMemberToGroupDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ 
    required: true,
    description: 'The ID of the social app group',
    example: 'social-app-123'
  })
  socialAppId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ 
    required: true,
    description: 'The ID of the user to add to the group',
    example: 'user-456'
  })
  userId: string;

  @IsOptional()
  @IsEnum(GroupMemberRole)
  @ApiProperty({ 
    required: false,
    enum: GroupMemberRole,
    description: 'The role of the user in the group',
    example: GroupMemberRole.USER,
    default: GroupMemberRole.USER
  })
  role?: GroupMemberRole;
}
