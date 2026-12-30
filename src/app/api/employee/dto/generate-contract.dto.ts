import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class GenerateContractDto {
  @ApiProperty({
    description: 'Contract text/content',
    example: 'EMPLOYMENT CONTRACT\n\nThis agreement is entered into on...',
  })
  @IsString()
  @IsNotEmpty()
  contractText: string;
}
