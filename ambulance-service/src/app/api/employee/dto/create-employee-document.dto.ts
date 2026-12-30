import { IsString, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DocumentType } from 'src/app/schema/employee-document.schema';

export class CreateEmployeeDocumentDto {
  @ApiProperty({ 
    enum: DocumentType, 
    required: true,
    description: 'Type of document being uploaded',
    example: DocumentType.RESUME_CV
  })
  @IsEnum(DocumentType)
  documentType: DocumentType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false, default: false, description: 'Whether this document is required' })
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;
}
