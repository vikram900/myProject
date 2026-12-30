import { IsString, IsEnum, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { HolidayType } from 'src/app/schema/holiday.schema';

export class CreateHolidayDto {
  @ApiProperty({ required: true, example: 'ORG001' })
  @IsString()
  organizationId: string;

  @ApiProperty({ required: true, example: 'Diwali' })
  @IsString()
  name: string;

  @ApiProperty({ example: '2026-10-20' })
  @IsDateString()
  date: string;

  @ApiProperty({ enum: HolidayType })
  @IsEnum(HolidayType)
  type: HolidayType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
