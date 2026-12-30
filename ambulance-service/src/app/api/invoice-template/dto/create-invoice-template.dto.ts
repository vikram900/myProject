import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMode } from 'src/app/schema';



export class CreateInvoiceTemplateDto {
  

  @IsString()
  @ApiProperty({ required: true,  })
  userId: string;

  @IsString()
  @ApiProperty({ required: true, description: 'User ID who owns the template' })
  bookingId: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Logo URL or path' })
  logo?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Company name' })
  companyName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({default: PaymentMode.ONLINE, enum: PaymentMode })
  payment_mode?: PaymentMode;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Invoice number' })
  invoiceNumber?: string;
  

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Invoice prefix' })
  invoice_Prefix?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Total distance' })
  totalDistance?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Price from booking' })
  price?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Total calculated price' })
  totalPrice?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Minimum billed amount' })
  minbilled?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Address' })
  address?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Phone number' })
  phone?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Email address' })
  email?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Disclaimer text' })
  disclaimer?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Additional notes' })
  note?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'Terms and conditions' })
  terms?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false, description: 'GST number' })
  gst_number?: string;

  @IsOptional()
  @ApiProperty({ required: false, description: 'Creation date' })
  createdOn?: Date;

  @IsOptional()
  @ApiProperty({ required: false, description: 'Last modified date' })
  modifiedOn?: Date;
} 