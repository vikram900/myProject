import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateEmployeeRoleDto {
  @ApiProperty({ 
    example: 'Registered Nurse', 
    description: 'Role name',
    required: false 
  })
  @IsOptional()
  @IsString()
  name?: string;
}
