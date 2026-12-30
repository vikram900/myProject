import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, IsEnum } from 'class-validator';
import { PostType } from 'src/app/schema/social.post.schema';

export class PostPaginationDto {
  @ApiProperty({ required: false, default: 1, description: 'Page number for pagination' })
  @IsOptional()
  @IsNumber()
  pageNumber?: number;

  @ApiProperty({ required: false, default: 10, description: 'Number of items per page' })
  @IsOptional()
  @IsNumber()
  pageSize?: number;

  @ApiProperty({ required: false, description: 'Search term to filter posts' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, enum: PostType, description: 'Filter posts by type' })
  @IsOptional()
  @IsEnum(PostType)
  postType?: PostType;

  @ApiProperty({ required: false, description: 'Filter posts by user ID' })
  @IsOptional()
  @IsString()
  userId?: string;
}
