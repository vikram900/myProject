import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsIn, IsOptional } from 'class-validator';

export class CreateMedicalProviderTypeDto {
    @ApiProperty({ example: 'Health Coach', type: 'string' })
    @IsString()
    name: string;
  
    @ApiProperty({ example: 'Guides individuals...', required: false, type: 'string' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({
        type: 'string',
        format: 'binary',
        required: true,
        description: 'Media file to upload',
      })
      thumbnail: any;
  }
  export class paginatedDataDto {
    @ApiProperty({ required: false })
    page_number: number;
  
    @ApiProperty({ required: false })
    page_size: number;
  
    @ApiProperty({ required: false })
    search: string;
  }
export class UpdateMedicalProviderTypeDto {
    @ApiProperty({ example: 'Health Coach', description: '', type: 'string' })
    @IsString()
    name: string;
  
  
  
  
    @ApiProperty({ required: false, type: 'string' })
    @IsOptional()
    @IsString()
    description?: string;
  
    @ApiProperty({
      type: 'string',
      format: 'binary',
      required: true,
      description: 'Media file to upload',
    })
    thumbnail: any;
} 