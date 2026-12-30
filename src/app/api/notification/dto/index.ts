import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsObject, IsArray, IsNotEmpty, IsEmail } from 'class-validator';

export class SendNotificationDto {
  @ApiProperty()
  @IsString()
  trigger: string;

  @ApiProperty()
  @IsString()
  language: string;

  @ApiProperty()
  @IsObject()
  placeholders: Record<string, string>;

  @ApiProperty()
  @IsString()
  mobile: string;
}

export class CallLinkDto {
  @ApiProperty({
    example: 'arjun',
    description: 'Name of the patient',
  })
  @IsString()
  @IsNotEmpty()
  patient_name: string;

  @ApiProperty({
    example: 'rishi kumar',
    description: 'Name of the family person',
  })
  @IsString()
  @IsNotEmpty()
  family_person_name: string;

  @ApiProperty({
    example: 'video-call456?channelName',
    description: 'Video call room link',
  })
  @IsString()
  @IsNotEmpty()
  call_room_link: string;

  @ApiProperty({
    example: '919560316581',
    description: 'Phone number',
  })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({
    example: 'abc@abc.com',
    description: 'Email address',
  })
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class CallLinkCreateDto {
  @ApiProperty({ type: [CallLinkDto] })
  payload: CallLinkDto[];
}