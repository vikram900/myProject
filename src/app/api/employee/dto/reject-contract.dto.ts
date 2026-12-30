import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class RejectContractDto {
  @ApiProperty({
    description: 'Reason for rejection',
    required: false,
    example: 'Terms need to be revised',
  })
  @IsString()
  @IsOptional()
  remarks?: string;
}
