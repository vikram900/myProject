import { ApiProperty } from '@nestjs/swagger';

export class CityGetListDto {
  @ApiProperty({ required: false })
  search: string;

  @ApiProperty({ required: false })
  stateId: string;

  @ApiProperty({ required: false })
  countryId: string;

  // @ApiProperty({ required: false,default:1 })
  // pageNumber: number;

  // @ApiProperty({ required: false,default:10 })
  // pageSize: number;

//   @ApiProperty({required:false})
//   cityName:string;
//   @ApiProperty({required:false})
//   stateName:string;
//   @ApiProperty({required:false})
//   countryName:string;
//   @ApiProperty({ required: false })
//   modifiedOn: string;
//   @ApiProperty({ required: false })
//   modifiedOn_To: string;
//   @ApiProperty({ required: false })
//   createdOn:Date
//   @ApiProperty({ required: false })
//   createdOn_To:Date

}

