import { IsArray, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AddExperienceDto } from './add-experience.dto';

export class BulkAddExperienceDto {
  @ApiProperty({ type: [AddExperienceDto], description: 'Array of experience entries' })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => AddExperienceDto)
  experience: AddExperienceDto[];
}
