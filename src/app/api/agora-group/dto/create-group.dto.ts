import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateGroupDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true })
  group_name: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  group_description?: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty({ required: true })
  created_by: string;

  @IsArray()
  @IsString({ each: true })
  @ApiProperty({ required: true })
  members: string[];
}