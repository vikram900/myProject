import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsIn } from 'class-validator';

export class UpdatePostPermissionDto {
  @ApiProperty({ 
    description: 'Post permission setting for the social app', 
    example: 'admin',
    enum: ['admin', 'member']
  })
  @IsString()
  @IsIn(['admin', 'member'])
  postPermission: string;
}
