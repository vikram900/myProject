import { ApiProperty } from '@nestjs/swagger';


export class CountryListQueryDto {
    
    @ApiProperty({ required: false })
    pageNumber: number;
  
    @ApiProperty({ required: false })
    pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;

//   @ApiProperty({ required: false })
//   isServed: boolean;
//    @ApiProperty({required:false})
//   countryName:string;
//   @ApiProperty({required:false})
//   currency:string;
//   @ApiProperty({required:false})
//   currencySymbol:string;
//   @ApiProperty({ required: false })
//   modifiedOn: string;
//   @ApiProperty({ required: false })
//   modifiedOn_To: string;
//   @ApiProperty({ required: false })
//   createdOn:Date
//   @ApiProperty({ required: false })
//   createdOn_To:Date
}
