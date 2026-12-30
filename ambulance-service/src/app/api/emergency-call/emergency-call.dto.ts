import { IsString, IsUrl, IsPhoneNumber } from 'class-validator';

export class EmergencyCallDto {
  @IsUrl()
  LINK: string;

  @IsString()
  family_person_name: string;

  @IsString()
  patient_name: string;

  @IsPhoneNumber('IN')
  phone: string;
}