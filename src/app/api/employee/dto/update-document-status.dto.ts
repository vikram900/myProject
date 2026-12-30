import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DocumentStatus } from 'src/app/schema/employee-document.schema';

export class UpdateDocumentStatusDto {
  @ApiProperty({ enum: DocumentStatus, required: true })
  @IsEnum(DocumentStatus)
  status: DocumentStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remarks?: string;
}
