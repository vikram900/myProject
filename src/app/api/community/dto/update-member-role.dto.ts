import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsEnum } from 'class-validator';
import { GroupMemberRole } from 'src/app/schema/social.groupmember.schema';

export class UpdateMemberRoleDto {
  @IsNotEmpty()
  @IsEnum(GroupMemberRole)
  @ApiProperty({ 
    required: true,
    enum: GroupMemberRole,
    description: 'The new role for the user in the group',
    example: GroupMemberRole.ADMIN
  })
  role: GroupMemberRole;
}
