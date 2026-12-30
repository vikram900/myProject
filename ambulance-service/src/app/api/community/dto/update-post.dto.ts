import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray, IsEnum, IsBoolean } from 'class-validator';
import { PostType, PostPrivacy } from 'src/app/schema/social.post.schema';

export class UpdatePostDto {
  @ApiProperty({ description: 'Updated content/text of the post', required: false, example: 'This is updated post content' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ description: 'Type of post', enum: PostType, required: false })
  @IsOptional()
  @IsEnum(PostType)
  postType?: PostType;

  @ApiProperty({ description: 'Privacy setting for the post', enum: PostPrivacy, required: false })
  @IsOptional()
  @IsEnum(PostPrivacy)
  privacy?: PostPrivacy;

  @ApiProperty({ description: 'Whether to pin this post', required: false, example: false })
  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    required: false,
    description: 'New media files to add to the post',
  })
  mediaFiles?: Express.Multer.File[];
}
