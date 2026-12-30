import { ApiProperty } from '@nestjs/swagger';

export class VendorCategoryQueryDto {
  @ApiProperty({ required: false })
  search: string;
}

