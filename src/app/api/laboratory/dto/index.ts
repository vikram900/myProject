import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsEnum,
  IsOptional,
  IsPhoneNumber,
  IsDateString,
  Matches,
} from 'class-validator';

enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
}

enum SampleMode {
  AtLab = 'at_lab',
  HomePickup = 'home_pickup',
}

export class CreateLaboratoryDto {
  @ApiProperty({ example: 'test lab' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: "manikonda" })
  @IsString()
  location_name: string;

  @ApiProperty({ example: 'Hyderabad' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'Tamilnadu' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: '25379' })
  @IsString()
  @IsNotEmpty()
  lab_id: string;

  @ApiProperty({ example: '332' })
  @IsString()
  @IsNotEmpty()
  location_id: string;

  @ApiProperty({ example: 'sahil Kumar' })
  @IsString()
  @IsNotEmpty()
  contact_person: string;

  @ApiProperty({ example: '9876543210' })
  @IsPhoneNumber('IN')
  contact_phone: string;

  @ApiProperty({ example: 'test@ABC.COM' })
  contact_email: string;


}
