import { IsArray, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AddEducationDto } from './add-education.dto';

export class BulkAddEducationDto {
  @ApiProperty({ type: [AddEducationDto], description: 'Array of education entries' })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => AddEducationDto)
  education: AddEducationDto[];
}
