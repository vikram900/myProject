import { ApiProperty } from "@nestjs/swagger";
import { IsArray } from "class-validator";

export class AddPriceTypeDto{

@ApiProperty()
title:string;

}

export class PriceTypePaginationDto{

    @ApiProperty({ required: false })
    pageNumber: number;
  
    @ApiProperty({ required: false })
    pageSize: number;
  
    @ApiProperty({ required: false })
    search: string;
    
    }

export class UpdatePriceTypeDto{

    @ApiProperty()
    title:string;
    
    }