import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEmail, IsBoolean } from 'class-validator';

export class CreateSocialAppDto {
  @ApiProperty({ description: 'Name of the social app', example: 'HealthConnect' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'i', example: 'e5232a3b-24b2-4c65-a2b6-f8203d1d433d' })
  @IsString()
  author: string;

  @ApiProperty({ description: 'Description of the social app', required: false, example: 'A healthcare social platform' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Address of the social app', required: false, example: '123 Main St, City' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Email contact for the social app', required: false, example: 'contact@healthconnect.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: 'Phone contact for the social app', required: false, example: '+1234567890' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    description: 'Icon image file for the social app',
  })
  icon?: Express.Multer.File;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: true,
    description: 'Cover image file for the social app',
  })
  cover_image: Express.Multer.File;
}

export class UpdateSocialAppDto {
  @ApiProperty({ description: 'Name of the social app', required: false, example: 'HealthConnect Pro' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Author of the social app', required: false, example: 'Jane Doe' })
  @IsOptional()
  @IsString()
  author?: string;

  @ApiProperty({ description: 'Description of the social app', required: false, example: 'An advanced healthcare social platform' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Address of the social app', required: false, example: '456 Oak Ave, City' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Email contact for the social app', required: false, example: 'info@healthconnect.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: 'Phone contact for the social app', required: false, example: '+0987654321' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    description: 'Icon image file for the social app',
  })
  icon?: Express.Multer.File;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    description: 'Cover image file for the social app',
  })
  cover_image?: Express.Multer.File;
}

export class SocialAppPaginationDto {
  @ApiProperty({ required: false, default: 1, description: 'Page number for pagination' })
  pageNumber: number;

  @ApiProperty({ required: false, default: 10, description: 'Number of items per page' })
  pageSize: number;

  @ApiProperty({ required: false, description: 'Search term to filter social apps' })
  search?: string;
}
