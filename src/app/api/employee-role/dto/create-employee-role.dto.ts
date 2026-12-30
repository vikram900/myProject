import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty,IsOptional } from 'class-validator';

export class CreateEmployeeRoleDto {
  @ApiProperty({ example: 'Registered Nurse', description: 'Role name' })
  @IsString()
  @IsNotEmpty()
  name: string;
  @ApiProperty({ example: true, description: 'Is customized' })
  // @IsBoolean()
  @IsOptional()
  isCustomized: boolean;

  @ApiProperty({ example: '123', description: 'Organization ID' })
  // @IsString()
  @IsOptional()
  organizationId: string;
}
