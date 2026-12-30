import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class UpdateDepartmentDto {
  @ApiProperty({ 
    example: 'Cardiology', 
    description: 'Department name',
    required: false 
  })
  @IsOptional()
  @IsString()
  name?: string;


}
