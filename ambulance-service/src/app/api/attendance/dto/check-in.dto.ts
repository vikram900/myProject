import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CheckInDto {
  @ApiProperty({ required: true, example: 'EMP001' })
  @IsString()
  employeeId: string;

  @ApiProperty({ required: true, example: 'ORG001' })
  @IsString()
  organizationId: string;

  @ApiProperty({ required: false, example: '08:30' })
  @IsOptional()
  @IsString()
  checkIn?: string;
}
