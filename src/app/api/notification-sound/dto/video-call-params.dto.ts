import { IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VideoCallParamsDto {
  @ApiProperty({ 
    description: 'Channel ID for the video call',
    required: false,
    example: 'channel_123'
  })
  @IsOptional()
  @IsString()
  channelId?: string;

  @ApiProperty({ 
    description: 'Name of the participant joining the call',
    required: false,
    example: 'John Doe'
  })
  @IsOptional()
  @IsString()
  participantName?: string;

  @ApiProperty({ 
    description: 'Name of the organizer who started the call',
    required: false,
    example: 'Dr. Smith'
  })
  @IsOptional()
  @IsString()
  organizerName?: string;

  @ApiProperty({ 
    description: 'Type of call (one-to-one, group, etc.)',
    required: false,
    example: 'one-to-one'
  })
  @IsOptional()
  @IsString()
  callType?: string;

  @ApiProperty({ 
    description: 'Consultation ID associated with the call',
    required: false,
    example: 'consultation_456'
  })
  @IsOptional()
  @IsString()
  consultationId?: string;

  @ApiProperty({ 
    description: 'Whether video is enabled for the call',
    required: false,
    example: true
  })
  @IsOptional()
  @IsBoolean()
  videoEnabled?: boolean;

  @ApiProperty({ 
    description: 'Whether audio is enabled for the call',
    required: false,
    example: true
  })
  @IsOptional()
  @IsBoolean()
  audioEnabled?: boolean;
}
