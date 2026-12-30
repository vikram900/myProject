import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, IsEnum } from 'class-validator';
import { PartnerStatus } from '../../../schema/partner-master.schema';

export class CreatePartnerMasterDto {
  @ApiProperty({ 
    description: 'Name of the partner',
    example: 'FitKart'
  })
  @IsString()
  name: string;

  @ApiProperty({ 
    description: 'URL of the partner logo',
    example: '/logos/fitkart.png',
    required: false
  })
  @IsString()
  @IsOptional()
  logo_url?: string;

  @ApiProperty({ 
    description: 'Contact email for the partner',
    example: 'support@fitkart.com'
  })
  @IsEmail()
  contact_email: string;

  @ApiProperty({ 
    description: 'URL for partner offers',
    example: 'https://fitkart.com/docty-offers',
    required: false
  })
  @IsString()
  @IsOptional()
  offer_url?: string;

  @ApiProperty({ 
    description: 'API endpoint for redemption',
    example: 'https://fitkart.com/api/redeem',
    required: false
  })
  @IsString()
  @IsOptional()
  redemption_api?: string;

  @ApiProperty({ 
    description: 'Status of the partner',
    enum: PartnerStatus,
    example: PartnerStatus.ACTIVE,
    default: PartnerStatus.ACTIVE
  })
  @IsEnum(PartnerStatus)
  @IsOptional()
  status?: PartnerStatus;
}
