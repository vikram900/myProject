import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber } from 'class-validator';
import { Types } from 'mongoose';

export class CreateProviderServiceGalleryDto {
  
  @ApiProperty({
  })

  @IsString()
  providerServiceId:string;
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Media file to upload',
    required: false,
  })
  @IsOptional()
  image_url: string;

  @ApiProperty({
    description: 'Alt text or description for the image',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Sort order for display',
    required: false,
  })
  @IsOptional()
  sort_order?: number;
}

export class paginatedDataDto {
    @ApiProperty({ required: false })
    page_number: number;
  
    @ApiProperty({ required: false })
    page_size: number;
  
    @ApiProperty({ required: false })
    search: string;
  }

  export class UpdateProviderServiceGalleryDto {
  
    @ApiProperty({})
    @IsString()
    providerServiceId:string;
    @ApiProperty({
      type: 'string',
      format: 'binary',
      description: 'Media file to upload',
      required: false,
    })
    @IsOptional()
    image_url: string;
  
    @ApiProperty({
      description: 'Alt text or description for the image',
      required: false,
    })
    @IsOptional()
    @IsString()
    description?: string;
  
    @ApiProperty({
      description: 'Sort order for display',
      required: false,
    })
    @IsOptional()
    sort_order?: number;
  }
