import { ApiProperty } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsDateString,
  IsEnum,
  Min,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { DocumentFor, UploadedDocumentStatus } from 'src/app/schema';

function toBoolean(value: unknown): unknown {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return value;
}

/**
 * One entry per logical document. File count per item is 1, or 2 when the linked
 * required document has `requiresBothSides` (front then back in `documents` array).
 */
export class UploadedDocumentBatchItemDto {
  @ApiProperty({ required: false, description: 'Links upload to a required-document row' })
  @IsOptional()
  @IsString()
  requiredDocumentId?: string;

  @ApiProperty({ example: 'Driving License' })
  @IsString()
  documentName: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  isRenewable?: boolean;

  @ApiProperty({ required: false, example: '2027-12-31' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}

export class AddUploadedDocumentBatchDto {
  @ApiProperty({ enum: DocumentFor, example: DocumentFor.DRIVER })
  @IsEnum(DocumentFor)
  ownerType: DocumentFor;

  @ApiProperty({ example: 'driver-123' })
  @IsString()
  ownerId: string;

  @ApiProperty({
    description:
      'JSON array; one object per logical doc. If required doc has requiresBothSides, send 2 files in order (front, back) for that item.',
    example: '[{"documentName":"Driving License","requiredDocumentId":"req-1"}]',
  })
  @Transform(({ value }) => {
    if (value == null || value === '') return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UploadedDocumentBatchItemDto)
  items: UploadedDocumentBatchItemDto[];
}

export class AddUploadedDocumentDto {
  @ApiProperty({ enum: DocumentFor, example: DocumentFor.DRIVER })
  @IsEnum(DocumentFor)
  ownerType: DocumentFor;

  @ApiProperty({ example: 'driver-123' })
  @IsString()
  ownerId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  requiredDocumentId?: string;

  @ApiProperty({ example: 'Driving License' })
  @IsString()
  documentName: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  documentImage: string;

  @ApiProperty({
    required: false,
    type: 'string',
    format: 'binary',
    description: 'Back side; required when linked required document has requiresBothSides',
  })
  documentImageBack?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  isRenewable?: boolean;

  @ApiProperty({ required: false, example: '2027-12-31' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}

/** Partial update for an uploaded document (multipart: optional text fields + optional new files). */
export class UpdateUploadedDocumentDto {
  @ApiProperty({ required: false, example: 'Driving License' })
  @IsOptional()
  @IsString()
  documentName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  isRenewable?: boolean;

  @ApiProperty({ required: false, example: '2027-12-31' })
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null || value === undefined ? undefined : value))
  @IsDateString()
  expiryDate?: string;

  @ApiProperty({ required: false, type: 'string', format: 'binary' })
  documentImage?: string;

  @ApiProperty({ required: false, type: 'string', format: 'binary' })
  documentImageBack?: string;
}

export class UpdateUploadedDocumentStatusDto {
  @ApiProperty({ enum: UploadedDocumentStatus, example: UploadedDocumentStatus.APPROVED })
  @IsEnum(UploadedDocumentStatus)
  status: UploadedDocumentStatus;

  @ApiProperty({ required: false, example: 'Document is blurry, please re-upload' })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class UploadedDocumentListDto {
  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  pageNumber?: number;

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  pageSize?: number;

  @ApiProperty({ required: false, enum: DocumentFor })
  @IsOptional()
  @IsEnum(DocumentFor)
  ownerType?: DocumentFor;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  ownerId?: string;

  @ApiProperty({ required: false, enum: UploadedDocumentStatus })
  @IsOptional()
  @IsEnum(UploadedDocumentStatus)
  status?: UploadedDocumentStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  isRenewable?: boolean;
}

export class UploadedDocumentExpiryStatsDto {
  @ApiProperty({ required: false, enum: DocumentFor })
  @IsOptional()
  @IsEnum(DocumentFor)
  ownerType?: DocumentFor;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  ownerId?: string;

  @ApiProperty({ required: false, enum: UploadedDocumentStatus })
  @IsOptional()
  @IsEnum(UploadedDocumentStatus)
  status?: UploadedDocumentStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  isRenewable?: boolean;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageNumber?: number;

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number;
}

export class UploadedDocumentCompletionDto {
  @ApiProperty({ enum: DocumentFor, example: DocumentFor.DRIVER })
  @IsEnum(DocumentFor)
  type: DocumentFor;

  @ApiProperty({ example: 'driver-123 / ambulance-123 / operator-123' })
  @IsString()
  id: string;
}
