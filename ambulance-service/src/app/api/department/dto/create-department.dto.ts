import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class CreateDepartmentDto {
  @ApiProperty({ example: 'Cardiology', description: 'Department name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: true, description: 'Is customized' })
  @IsOptional()
  isCustomized: boolean;

  @ApiProperty({ example: '123', description: 'Organization ID' })
  @IsOptional()
  organizationId: string;

}
