import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({ description: 'User ID who is commenting' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ description: 'Social Post ID to comment on' })
  @IsString()
  @IsNotEmpty()
  socialPostId: string;

  @ApiProperty({ description: 'Comment content' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ description: 'Parent comment ID for replies', required: false })
  @IsString()
  @IsOptional()
  parentCommentId?: string;
}

export class UpdateCommentDto {
  @ApiProperty({ description: 'Comment content' })
  @IsString()
  @IsNotEmpty()
  content: string;
}

export class GetPostCommentsDto {
  @ApiProperty({ description: 'Social Post ID to get comments for' })
  @IsString()
  @IsNotEmpty()
  socialPostId: string;
}

export class DeleteCommentDto {
  @ApiProperty({ description: 'Comment ID to delete' })
  @IsString()
  @IsNotEmpty()
  commentId: string;
}
