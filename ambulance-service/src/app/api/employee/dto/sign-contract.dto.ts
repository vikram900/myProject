import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, ValidateIf } from 'class-validator';

export class SignContractDto {
  @ApiProperty({
    description: 'Signature image URL (S3/Cloudinary)',
    required: false,
    example: 'https://s3.amazonaws.com/signatures/signature-123.png',
  })
  @IsString()
  @IsOptional()
  @ValidateIf((o) => !o.signatureBase64)
  signatureUrl?: string;

  @ApiProperty({
    description: 'Signature as base64 string',
    required: false,
    example: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...',
  })
  @IsString()
  @IsOptional()
  @ValidateIf((o) => !o.signatureUrl)
  signatureBase64?: string;

  @ApiProperty({
    description: 'Name of person signing',
    required: false,
    example: 'John Doe',
  })
  @IsString()
  @IsOptional()
  signedBy?: string;
}
