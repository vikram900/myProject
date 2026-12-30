import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RemoveMemberFromGroupDto {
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
    description: 'The ID of the user to remove from the group',
    example: 'user-456'
  })
  userId: string;
}
