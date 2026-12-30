import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsIn, IsOptional } from 'class-validator';

export class CreateMediaDto {
  @ApiProperty({ example: 'medicines', description: 'Category of the media (e.g., medicines, labs, diagnostics, pharmacy, etc.)', type: 'string' })
  @IsString()
  category: string;


  @ApiProperty({ example: 'free', description: 'Access type: free or paid', enum: ['free', 'paid'], type: 'string' })
  @IsString()
  @IsIn(['free', 'paid'])
  access: 'free' | 'paid';

  @ApiProperty({ example: 'Promotional banner for new medicine', required: false, type: 'string' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: true,
    description: 'Media file to upload',
  })
  file: any;
}

export class UpdateMediaDto {
  @ApiProperty({ example: 'medicines', required: false, description: 'Category of the media (e.g., medicines, labs, diagnostics, pharmacy, etc.)', type: 'string' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ example: 'image', required: false, description: 'Type of media (e.g., image, video, flyer, svg, etc.)', type: 'string' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ example: 'free', required: false, description: 'Access type: free or paid', enum: ['free', 'paid'], type: 'string' })
  @IsOptional()
  @IsString()
  @IsIn(['free', 'paid'])
  access?: 'free' | 'paid';

  @ApiProperty({ example: 'Promotional banner for new medicine', required: false, type: 'string' })
  @IsOptional()
  @IsString()
  description?: string;
} 