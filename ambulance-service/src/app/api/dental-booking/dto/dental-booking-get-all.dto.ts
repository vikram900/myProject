import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class DentalBookingGetAll {
  @ApiProperty({ required: false, description: "Page number (1-based)", example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  pageNumber?: number;

  @ApiProperty({ required: false, description: "Number of items per page", example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  pageSize?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, description: "Filter by doctor name", example: "Dr. John Doe" })
  @IsOptional()
  @IsString()
  doctorname?: string;

  @ApiProperty({ required: false, description: "Filter by status", example: "Pending", type: String })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ required: false, description: "Filter by date", example: "2024-01-15" })
  @IsOptional()
  @IsString()
  date?: string;
} 