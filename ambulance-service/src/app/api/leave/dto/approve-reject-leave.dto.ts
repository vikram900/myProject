import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApproveLeaveDto {
  @ApiProperty({ required: false, example: 'EMP_ADMIN' })
  @IsOptional()
  @IsString()
  approvedBy?: string;
}

export class RejectLeaveDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remarks?: string;
}
