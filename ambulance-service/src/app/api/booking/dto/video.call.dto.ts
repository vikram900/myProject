import { IsNotEmpty, IsString, IsIn, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DoctorStatus } from 'src/app/schema';

export class VideoCallDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  consulationReqId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  userId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  organizerId: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  organizerRole: string;


}