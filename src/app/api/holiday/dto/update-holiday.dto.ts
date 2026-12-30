import { IsString, IsEnum, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { HolidayType } from 'src/app/schema/holiday.schema';

export class UpdateHolidayDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiProperty({ enum: HolidayType, required: false })
  @IsOptional()
  @IsEnum(HolidayType)
  type?: HolidayType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
