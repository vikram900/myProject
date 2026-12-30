import { IsString, IsNumber, IsBoolean, IsObject, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class TestSuggestionAdd{
 @ApiProperty({ required: false })
  @IsString()
  @IsNotEmpty()
  test_id: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsNotEmpty()
  disease_id : string;
}


export class TestSuggestionUpdate{
    @ApiProperty({ required: false })
     @IsString()
     @IsNotEmpty()
     test_id: string;
   
     @ApiProperty({ required: false })
     @IsString()
     @IsNotEmpty()
     disease_id : string;
   }

   export class TestSuggestionGetAll {
    @ApiProperty({ required: false,default:1 })
      pageNumber: number;
    
      @ApiProperty({ required: false,default:10 })
      pageSize: number;
    
      @ApiProperty({ required: false })
      search: string;
  }