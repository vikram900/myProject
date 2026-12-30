import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class TranscriptionStopDto {
  @ApiProperty({ description: 'STT agent ID from start response' })
  @IsString()
  agentId: string;
}
