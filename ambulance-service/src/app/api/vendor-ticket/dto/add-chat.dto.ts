import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddChatDto {
  @ApiProperty({ example: 'provider', description: 'Sender (provider or vendor)' })
  @IsString()
  sender: string; // provider, vendor

  @ApiProperty({ example: 'Please correct invoice', description: 'Chat message' })
  @IsString()
  message: string;

  @ApiProperty({ example: [], description: 'Attachment URLs', required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}

